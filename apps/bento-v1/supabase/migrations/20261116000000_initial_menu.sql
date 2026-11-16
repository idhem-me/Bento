begin;

create schema bento_private;
revoke all on schema bento_private from public, anon, authenticated, service_role;

create table public.restaurants (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id),
  slug text not null unique check (length(slug) between 1 and 80 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (length(btrim(name)) between 1 and 160),
  draft_revision bigint not null default 0,
  published_revision bigint
);

create index restaurants_owner_id_idx on public.restaurants (owner_id);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants (id),
  name text not null check (length(btrim(name)) between 1 and 160),
  position integer not null default 0 check (position >= 0),
  archived_at timestamptz,
  unique (restaurant_id, id)
);

create table public.dishes (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null,
  category_id uuid not null,
  name text not null check (length(btrim(name)) between 1 and 160),
  description text not null default '' check (length(description) <= 4000),
  price_cents integer not null check (price_cents >= 0),
  position integer not null default 0 check (position >= 0),
  archived_at timestamptz,
  foreign key (restaurant_id, category_id) references public.categories (restaurant_id, id)
);

create index dishes_restaurant_category_idx on public.dishes (restaurant_id, category_id);

create table bento_private.menu_publications (
  restaurant_id uuid not null references public.restaurants (id),
  draft_revision bigint not null,
  restaurant_name text not null,
  categories jsonb not null,
  published_at timestamptz not null default statement_timestamp(),
  primary key (restaurant_id, draft_revision)
);

alter table public.restaurants
  add foreign key (id, published_revision)
    references bento_private.menu_publications (restaurant_id, draft_revision);

alter table public.restaurants enable row level security;
alter table public.categories enable row level security;
alter table public.dishes enable row level security;

revoke all on public.restaurants, public.categories, public.dishes
  from public, anon, authenticated, service_role;
revoke all on bento_private.menu_publications from public, anon, authenticated, service_role;

grant select on public.restaurants, public.categories, public.dishes to authenticated;
grant insert (slug, name), update (name) on public.restaurants to authenticated;
grant insert (restaurant_id, name, position), update (name, position, archived_at)
  on public.categories to authenticated;
grant insert (restaurant_id, category_id, name, description, price_cents, position),
      update (category_id, name, description, price_cents, position, archived_at)
  on public.dishes to authenticated;

create policy restaurants_owner on public.restaurants
  for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy categories_owner on public.categories
  for all to authenticated
  using (exists (
    select 1 from public.restaurants as restaurant
    where restaurant.id = categories.restaurant_id and restaurant.owner_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.restaurants as restaurant
    where restaurant.id = categories.restaurant_id and restaurant.owner_id = (select auth.uid())
  ));

create policy dishes_owner on public.dishes
  for all to authenticated
  using (exists (
    select 1 from public.restaurants as restaurant
    where restaurant.id = dishes.restaurant_id and restaurant.owner_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.restaurants as restaurant
    where restaurant.id = dishes.restaurant_id and restaurant.owner_id = (select auth.uid())
  ));

create function bento_private.revise_restaurant_name()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.name is distinct from old.name then
    new.draft_revision := old.draft_revision + 1;
  end if;
  return new;
end;
$$;

create trigger revise_restaurant_name
  before update of name on public.restaurants
  for each row execute function bento_private.revise_restaurant_name();

create function bento_private.revise_catalogue()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.restaurants
  set draft_revision = draft_revision + 1
  where id = new.restaurant_id;
  return new;
end;
$$;

create trigger revise_categories
  after insert or update of name, position, archived_at on public.categories
  for each row execute function bento_private.revise_catalogue();

-- A price is live data. Updating it alone does not invalidate a prepared publication.
create trigger revise_dishes
  after insert or update of category_id, name, description, position, archived_at on public.dishes
  for each row execute function bento_private.revise_catalogue();

revoke all on function bento_private.revise_restaurant_name(),
  bento_private.revise_catalogue() from public, anon, authenticated, service_role;

create function public.publish_menu(target_restaurant uuid, expected_revision bigint)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  restaurant public.restaurants%rowtype;
  projected_categories jsonb;
begin
  select * into restaurant
  from public.restaurants
  where id = target_restaurant and owner_id = (select auth.uid())
  for update;

  if not found then
    raise exception 'Restaurant not accessible' using errcode = '42501';
  end if;

  if restaurant.draft_revision is distinct from expected_revision then
    raise exception 'Draft revision changed' using errcode = '40001';
  end if;

  if restaurant.published_revision = expected_revision then
    return expected_revision;
  end if;

  select coalesce(jsonb_agg(
    jsonb_build_object('id', category.id, 'name', category.name, 'dishes', contents.dishes)
    order by category.position, category.id
  ), '[]'::jsonb)
  into projected_categories
  from public.categories as category
  cross join lateral (
    select jsonb_agg(
      jsonb_build_object('id', dish.id, 'name', dish.name, 'description', dish.description)
      order by dish.position, dish.id
    ) as dishes
    from public.dishes as dish
    where dish.restaurant_id = restaurant.id and dish.category_id = category.id
      and dish.archived_at is null
  ) as contents
  where category.restaurant_id = restaurant.id and category.archived_at is null
    and contents.dishes is not null;

  if jsonb_array_length(projected_categories) = 0 then
    raise exception 'A published menu needs at least one dish' using errcode = '23514';
  end if;

  insert into bento_private.menu_publications (
    restaurant_id, draft_revision, restaurant_name, categories
  ) values (restaurant.id, expected_revision, restaurant.name, projected_categories);

  update public.restaurants set published_revision = expected_revision where id = restaurant.id;
  return expected_revision;
end;
$$;

create function public.read_published_menu(target_slug text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'slug', restaurant.slug,
    'name', publication.restaurant_name,
    'published_at', publication.published_at,
    'categories', (
      select jsonb_agg(
        jsonb_set(category.item, '{dishes}', (
          select jsonb_agg(
            dish.item || jsonb_build_object('price_cents', live.price_cents)
            order by dish.position
          )
          from jsonb_array_elements(category.item -> 'dishes') with ordinality as dish(item, position)
          join public.dishes as live
            on live.id = (dish.item ->> 'id')::uuid and live.restaurant_id = restaurant.id
        ))
        order by category.position
      )
      from jsonb_array_elements(publication.categories) with ordinality as category(item, position)
    )
  )
  from public.restaurants as restaurant
  join bento_private.menu_publications as publication
    on publication.restaurant_id = restaurant.id and publication.draft_revision = restaurant.published_revision
  where restaurant.slug = target_slug;
$$;

revoke all on function public.publish_menu(uuid, bigint), public.read_published_menu(text)
  from public, anon, authenticated, service_role;
grant execute on function public.publish_menu(uuid, bigint) to authenticated;
grant execute on function public.read_published_menu(text) to anon, authenticated;

commit;
