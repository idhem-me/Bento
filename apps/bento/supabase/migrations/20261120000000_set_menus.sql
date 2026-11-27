begin;

create table public.set_menus (
  id uuid primary key,
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  name text not null check (length(name) <= 160 and name ~ '[^[:space:]]'),
  description text not null check (length(description) <= 4000 and description ~ '[^[:space:]]'),
  price_cents integer not null check (price_cents >= 0),
  position integer not null check (position >= 0),
  archived_at timestamptz
);

create index set_menus_active_order on public.set_menus (restaurant_id, position, id) where archived_at is null;
alter table public.set_menus enable row level security;
revoke all on public.set_menus from public, anon, authenticated, service_role;
grant select on public.set_menus to authenticated;

create policy set_menus_owner on public.set_menus for select to authenticated using (
  exists (
    select 1 from public.restaurants as r
    where r.id = set_menus.restaurant_id and r.owner_id = (select auth.uid())
  )
);

create trigger revise_set_menus
  after insert or update of name, description, price_cents, position, archived_at on public.set_menus
  for each row execute function bento_private.revise_catalogue();

alter table bento_private.menu_publications add column set_menus jsonb not null default '[]'::jsonb;

create function public.save_set_menu(
  target_restaurant uuid, target_set_menu uuid, expected_revision bigint, request_id uuid,
  set_menu_name text, set_menu_description text, set_menu_price_cents integer
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  revision bigint := bento_private.lock_catalogue_restaurant(target_restaurant);
  item_id uuid := coalesce(target_set_menu, request_id);
  normalized_name text := btrim(set_menu_name);
  normalized_description text := btrim(set_menu_description);
  current_item public.set_menus%rowtype;
begin
  if (target_set_menu is null) = (request_id is null) then
    raise exception 'Use an item ID for edits or a request ID for creation' using errcode = '22023';
  end if;

  select * into current_item from public.set_menus
  where id = item_id and restaurant_id = target_restaurant and archived_at is null;
  if target_set_menu is null and found then
    if (current_item.name, current_item.description, current_item.price_cents)
      is not distinct from (normalized_name, normalized_description, set_menu_price_cents) then
      return item_id;
    end if;
    raise exception 'Set menu request no longer matches the draft' using errcode = '40001';
  end if;

  if revision is distinct from expected_revision then
    raise exception 'Draft revision changed' using errcode = '40001';
  end if;

  if target_set_menu is null then
    insert into public.set_menus (id, restaurant_id, name, description, price_cents, position)
    select item_id, target_restaurant, normalized_name, normalized_description, set_menu_price_cents,
      coalesce(max(s.position) + 1, 0)
    from public.set_menus as s where s.restaurant_id = target_restaurant and s.archived_at is null
    on conflict (id) do nothing;
    if not found then
      raise exception 'Set menu request no longer matches the draft' using errcode = '40001';
    end if;
  else
    if current_item.id is null then
      raise exception 'Set menu not accessible' using errcode = '42501';
    end if;
    if (current_item.name, current_item.description, current_item.price_cents)
      is distinct from (normalized_name, normalized_description, set_menu_price_cents) then
      update public.set_menus set name = normalized_name, description = normalized_description,
        price_cents = set_menu_price_cents where id = item_id;
    end if;
  end if;
  return item_id;
end;
$$;

create function public.archive_set_menu(target_restaurant uuid, target_set_menu uuid, expected_revision bigint)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  revision bigint := bento_private.lock_catalogue_restaurant(target_restaurant);
  archived timestamptz;
begin
  select archived_at into archived from public.set_menus
  where restaurant_id = target_restaurant and id = target_set_menu;
  if not found then
    raise exception 'Set menu not accessible' using errcode = '42501';
  end if;
  if archived is not null then
    return target_set_menu;
  end if;
  if revision is distinct from expected_revision then
    raise exception 'Draft revision changed' using errcode = '40001';
  end if;
  update public.set_menus set archived_at = statement_timestamp() where id = target_set_menu;
  return target_set_menu;
end;
$$;

revoke all on function public.save_set_menu(uuid, uuid, bigint, uuid, text, text, integer),
  public.archive_set_menu(uuid, uuid, bigint) from public, anon, authenticated, service_role;
grant execute on function public.save_set_menu(uuid, uuid, bigint, uuid, text, text, integer),
  public.archive_set_menu(uuid, uuid, bigint) to authenticated;

create or replace function public.publish_menu(target_restaurant uuid, expected_revision bigint)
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
      jsonb_build_object(
        'id', dish.id, 'name', dish.name, 'description', dish.description,
        'is_vegetarian', dish.is_vegetarian, 'is_vegan', dish.is_vegan
      )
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
    restaurant_id, draft_revision, restaurant_name, categories, set_menus
  ) values (
    restaurant.id, expected_revision, restaurant.name, projected_categories,
    (select coalesce(jsonb_agg(
      jsonb_build_object('id', s.id, 'name', s.name, 'description', s.description, 'price_cents', s.price_cents)
      order by s.position, s.id
    ), '[]'::jsonb)
    from public.set_menus as s where s.restaurant_id = restaurant.id and s.archived_at is null)
  );

  update public.restaurants set published_revision = expected_revision where id = restaurant.id;
  return expected_revision;
end;
$$;

create or replace function public.read_published_menu(target_slug text)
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
    'set_menus', publication.set_menus,
    'categories', (
      select coalesce(jsonb_agg(
        jsonb_set(category.item, '{dishes}', visible.dishes)
        order by category.position
      ), '[]'::jsonb)
      from jsonb_array_elements(publication.categories) with ordinality as category(item, position)
      cross join lateral (
        select jsonb_agg(
          dish.item || jsonb_build_object(
            'price_cents', live.price_cents, 'is_available', live.is_available,
            -- Legacy publications contain no declarations. Never read them from the live draft.
            'is_vegetarian', coalesce(dish.item -> 'is_vegetarian', 'false'::jsonb),
            'is_vegan', coalesce(dish.item -> 'is_vegan', 'false'::jsonb)
          )
          order by dish.position
        ) as dishes
        from jsonb_array_elements(category.item -> 'dishes') with ordinality as dish(item, position)
        join public.dishes as live
          on live.id = (dish.item ->> 'id')::uuid and live.restaurant_id = restaurant.id
        where live.is_available or restaurant.show_sold_out
      ) as visible
      where visible.dishes is not null
    )
  )
  from public.restaurants as restaurant
  join bento_private.menu_publications as publication
    on publication.restaurant_id = restaurant.id and publication.draft_revision = restaurant.published_revision
  where restaurant.slug = target_slug;
$$;

commit;

