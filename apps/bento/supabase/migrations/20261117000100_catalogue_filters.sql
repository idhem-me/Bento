begin;

alter table public.dishes
  add column is_vegetarian boolean not null default false,
  add column is_vegan boolean not null default false;

create or replace trigger revise_dishes
  after insert or update of category_id, name, description, position, archived_at, is_vegetarian, is_vegan
  on public.dishes for each row execute function bento_private.revise_catalogue();

create function bento_private.lock_catalogue_restaurant(target_restaurant uuid)
returns bigint
language plpgsql
set search_path = ''
as $$
declare
  revision bigint;
begin
  select r.draft_revision into revision
  from public.restaurants as r
  where r.id = target_restaurant and r.owner_id = (select auth.uid())
  for update;

  if not found then
    raise exception 'Restaurant not accessible' using errcode = '42501';
  end if;
  return revision;
end;
$$;

create function public.save_catalogue_category(
  target_restaurant uuid, target_category uuid, expected_revision bigint, category_name text, request_id uuid
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  revision bigint := bento_private.lock_catalogue_restaurant(target_restaurant);
  normalized_name text := btrim(category_name);
  current_category public.categories%rowtype;
begin
  if normalized_name is null or normalized_name !~ '[^[:space:]]' or length(normalized_name) > 160 then
    raise exception 'Category name is invalid' using errcode = '23514';
  end if;
  if (target_category is null) = (request_id is null) then
    raise exception 'Use a category ID for edits or a request ID for creation' using errcode = '22023';
  end if;

  if target_category is null then
    select * into current_category from public.categories as c
    where c.id = request_id and c.restaurant_id = target_restaurant;
    if found then
      if current_category.archived_at is null and current_category.name = normalized_name then
        return request_id;
      end if;
      raise exception 'Category request no longer matches the draft' using errcode = '40001';
    end if;
  end if;

  if revision is distinct from expected_revision then
    raise exception 'Draft revision changed' using errcode = '40001';
  end if;

  if target_category is null then
    insert into public.categories (id, restaurant_id, name, position)
    select request_id, target_restaurant, normalized_name, coalesce(max(c.position) + 1, 0)
    from public.categories as c where c.restaurant_id = target_restaurant and c.archived_at is null
    on conflict (id) do nothing;
    if not found then
      raise exception 'Category request no longer matches the draft' using errcode = '40001';
    end if;
    return request_id;
  end if;

  select * into current_category from public.categories as c
  where c.id = target_category and c.restaurant_id = target_restaurant and c.archived_at is null;
  if not found then
    raise exception 'Category not accessible' using errcode = '42501';
  end if;
  if current_category.name is distinct from normalized_name then
    update public.categories set name = normalized_name where id = current_category.id;
  end if;
  return target_category;
end;
$$;

create function public.save_catalogue_dish(
  target_restaurant uuid, target_category uuid, target_dish uuid, expected_revision bigint,
  dish_name text, dish_description text, dish_price_cents integer, vegetarian boolean, vegan boolean, request_id uuid
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  revision bigint := bento_private.lock_catalogue_restaurant(target_restaurant);
  normalized_name text := btrim(dish_name);
  normalized_description text := coalesce(dish_description, '');
  current_dish public.dishes%rowtype;
begin
  if normalized_name is null or normalized_name !~ '[^[:space:]]' or length(normalized_name) > 160
    or length(normalized_description) > 4000 or vegetarian is null or vegan is null then
    raise exception 'Dish name, description or tags are invalid' using errcode = '23514';
  end if;
  if (target_dish is null) = (request_id is null) or (target_dish is not null and dish_price_cents is not null) then
    raise exception 'Use a dish ID for edits or a request ID for creation' using errcode = '22023';
  end if;
  if target_dish is null and (dish_price_cents is null or dish_price_cents < 0) then
    raise exception 'New dishes need a valid price' using errcode = '23514';
  end if;

  perform 1 from public.categories as c
  where c.id = target_category and c.restaurant_id = target_restaurant and c.archived_at is null;
  if not found then
    raise exception 'Category not accessible' using errcode = '42501';
  end if;

  if target_dish is null then
    select * into current_dish from public.dishes as d
    where d.id = request_id and d.restaurant_id = target_restaurant and d.category_id = target_category;
    if found then
      if current_dish.archived_at is null
        and (current_dish.name, current_dish.description, current_dish.price_cents, current_dish.is_vegetarian, current_dish.is_vegan)
          is not distinct from (normalized_name, normalized_description, dish_price_cents, vegetarian, vegan) then
        return request_id;
      end if;
      raise exception 'Dish request no longer matches the draft' using errcode = '40001';
    end if;
  end if;

  if revision is distinct from expected_revision then
    raise exception 'Draft revision changed' using errcode = '40001';
  end if;

  if target_dish is null then
    insert into public.dishes (id, restaurant_id, category_id, name, description, price_cents, position, is_vegetarian, is_vegan)
    select request_id, target_restaurant, target_category, normalized_name, normalized_description, dish_price_cents,
      coalesce(max(d.position) + 1, 0), vegetarian, vegan
    from public.dishes as d
    where d.restaurant_id = target_restaurant and d.category_id = target_category and d.archived_at is null
    on conflict (id) do nothing;
    if not found then
      raise exception 'Dish request no longer matches the draft' using errcode = '40001';
    end if;
    return request_id;
  end if;

  select * into current_dish from public.dishes as d
  where d.id = target_dish and d.restaurant_id = target_restaurant and d.category_id = target_category
    and d.archived_at is null;
  if not found then
    raise exception 'Dish not accessible' using errcode = '42501';
  end if;
  if (current_dish.name, current_dish.description, current_dish.is_vegetarian, current_dish.is_vegan)
    is distinct from (normalized_name, normalized_description, vegetarian, vegan) then
    update public.dishes set name = normalized_name, description = normalized_description,
      is_vegetarian = vegetarian, is_vegan = vegan where id = current_dish.id;
  end if;
  return target_dish;
end;
$$;

create function public.archive_catalogue_item(
  target_restaurant uuid, target_category uuid, target_dish uuid, expected_revision bigint
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  revision bigint := bento_private.lock_catalogue_restaurant(target_restaurant);
  category_archived_at timestamptz;
  dish_archived_at timestamptz;
begin
  select c.archived_at into category_archived_at from public.categories as c
  where c.id = target_category and c.restaurant_id = target_restaurant;
  if not found then
    raise exception 'Category not accessible' using errcode = '42501';
  end if;

  if target_dish is not null then
    select d.archived_at into dish_archived_at from public.dishes as d
    where d.id = target_dish and d.restaurant_id = target_restaurant and d.category_id = target_category;
    if not found then
      raise exception 'Dish not accessible' using errcode = '42501';
    end if;
    if dish_archived_at is not null then
      return target_dish;
    end if;
    if category_archived_at is not null then
      raise exception 'Category not accessible' using errcode = '42501';
    end if;
  elsif category_archived_at is not null then
    return target_category;
  end if;

  if revision is distinct from expected_revision then
    raise exception 'Draft revision changed' using errcode = '40001';
  end if;

  if target_dish is null then
    update public.categories set archived_at = statement_timestamp() where id = target_category;
    return target_category;
  end if;
  update public.dishes set archived_at = statement_timestamp() where id = target_dish;
  return target_dish;
end;
$$;

revoke all on function bento_private.lock_catalogue_restaurant(uuid)
  from public, anon, authenticated, service_role;

revoke all on function public.save_catalogue_category(uuid, uuid, bigint, text, uuid),
  public.save_catalogue_dish(uuid, uuid, uuid, bigint, text, text, integer, boolean, boolean, uuid),
  public.archive_catalogue_item(uuid, uuid, uuid, bigint)
  from public, anon, authenticated, service_role;

grant execute on function public.save_catalogue_category(uuid, uuid, bigint, text, uuid),
  public.save_catalogue_dish(uuid, uuid, uuid, bigint, text, text, integer, boolean, boolean, uuid),
  public.archive_catalogue_item(uuid, uuid, uuid, bigint) to authenticated;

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
    restaurant_id, draft_revision, restaurant_name, categories
  ) values (restaurant.id, expected_revision, restaurant.name, projected_categories);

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
