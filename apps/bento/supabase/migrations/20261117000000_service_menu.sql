begin;

alter table public.restaurants add column show_sold_out boolean not null default true;
alter table public.dishes add column is_available boolean not null default true;

create function bento_private.lock_service_dish(target_restaurant uuid, target_dish uuid)
returns public.dishes
language plpgsql
set search_path = ''
as $$
declare
  dish public.dishes%rowtype;
begin
  -- Lock the restaurant before the dish, as in the editorial save.
  perform 1 from public.restaurants as restaurant
  where restaurant.id = target_restaurant and restaurant.owner_id = (select auth.uid())
  for update;
  if not found then
    raise exception 'Restaurant not accessible' using errcode = '42501';
  end if;

  select * into dish from public.dishes as existing
  where existing.id = target_dish and existing.restaurant_id = target_restaurant
    and existing.archived_at is null
  for update;
  if not found then
    raise exception 'Dish not accessible' using errcode = '42501';
  end if;
  return dish;
end;
$$;

create function public.update_dish_price(
  target_restaurant uuid, target_dish uuid, expected_price_cents integer, new_price_cents integer
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  dish public.dishes%rowtype := bento_private.lock_service_dish(target_restaurant, target_dish);
begin
  if expected_price_cents is null or expected_price_cents < 0
    or new_price_cents is null or new_price_cents < 0 then
    raise exception 'Both prices must be valid' using errcode = '23514';
  end if;
  if dish.price_cents = new_price_cents then
    return true;
  end if;
  if dish.price_cents is distinct from expected_price_cents then
    raise exception 'Dish price changed' using errcode = '40001';
  end if;

  update public.dishes set price_cents = new_price_cents where id = dish.id;
  return true;
end;
$$;

create function public.update_dish_availability(
  target_restaurant uuid, target_dish uuid, expected_available boolean, new_available boolean
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  dish public.dishes%rowtype := bento_private.lock_service_dish(target_restaurant, target_dish);
begin
  if expected_available is null or new_available is null then
    raise exception 'Both availability values are required' using errcode = '22023';
  end if;
  if dish.is_available = new_available then
    return true;
  end if;
  if dish.is_available is distinct from expected_available then
    raise exception 'Dish availability changed' using errcode = '40001';
  end if;

  update public.dishes set is_available = new_available where id = dish.id;
  return true;
end;
$$;

create function public.update_sold_out_visibility(
  target_restaurant uuid, expected_show_sold_out boolean, new_show_sold_out boolean
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_show_sold_out boolean;
begin
  select restaurant.show_sold_out into current_show_sold_out
  from public.restaurants as restaurant
  where restaurant.id = target_restaurant and restaurant.owner_id = (select auth.uid())
  for update;
  if not found then
    raise exception 'Restaurant not accessible' using errcode = '42501';
  end if;
  if expected_show_sold_out is null or new_show_sold_out is null then
    raise exception 'Both visibility values are required' using errcode = '22023';
  end if;
  if current_show_sold_out = new_show_sold_out then
    return true;
  end if;
  if current_show_sold_out is distinct from expected_show_sold_out then
    raise exception 'Sold out visibility changed' using errcode = '40001';
  end if;

  update public.restaurants set show_sold_out = new_show_sold_out where id = target_restaurant;
  return true;
end;
$$;

create function public.read_live_dish_ids(target_restaurant uuid)
returns uuid[]
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  live_ids uuid[];
begin
  select array(
    select (dish.item ->> 'id')::uuid
    from jsonb_array_elements(publication.categories) with ordinality as category(item, position)
    cross join lateral jsonb_array_elements(category.item -> 'dishes') with ordinality as dish(item, position)
    order by category.position, dish.position
  ) into live_ids
  from public.restaurants as restaurant
  left join bento_private.menu_publications as publication
    on publication.restaurant_id = restaurant.id and publication.draft_revision = restaurant.published_revision
  where restaurant.id = target_restaurant and restaurant.owner_id = (select auth.uid());
  if not found then
    raise exception 'Restaurant not accessible' using errcode = '42501';
  end if;
  return live_ids;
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
          dish.item || jsonb_build_object('price_cents', live.price_cents, 'is_available', live.is_available)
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

create function public.save_first_dish_checked(
  target_restaurant uuid,
  target_category uuid,
  target_dish uuid,
  restaurant_name text,
  category_name text,
  dish_name text,
  dish_description text,
  dish_price_cents integer,
  new_slug text,
  expected_revision bigint,
  expected_price_cents integer
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  current_price_cents integer;
  effective_price_cents integer := dish_price_cents;
begin
  if target_dish is not null then
    if target_category is null or expected_price_cents is null or expected_price_cents < 0 then
      raise exception 'An existing dish requires its category and price before editing' using errcode = '22023';
    end if;

    perform 1 from public.restaurants as restaurant
    where restaurant.id = target_restaurant and restaurant.owner_id = (select auth.uid())
    for update;
    if not found then
      raise exception 'Restaurant not accessible' using errcode = '42501';
    end if;

    select dish.price_cents into current_price_cents
    from public.dishes as dish
    where dish.id = target_dish and dish.restaurant_id = target_restaurant
      and dish.category_id = target_category and dish.archived_at is null
    for update;
    if not found then
      raise exception 'Dish not accessible' using errcode = '42501';
    end if;

    if dish_price_cents = expected_price_cents then
      effective_price_cents := current_price_cents;
    elsif current_price_cents is distinct from expected_price_cents
      and current_price_cents is distinct from dish_price_cents then
      raise exception 'Dish price changed' using errcode = '40001';
    end if;
  elsif expected_price_cents is not null then
    raise exception 'A new dish does not have a previous price' using errcode = '22023';
  end if;

  return public.save_first_dish(target_restaurant, target_category, target_dish,
    restaurant_name, category_name, dish_name, dish_description, effective_price_cents, new_slug, expected_revision);
end;
$$;

revoke all on function bento_private.lock_service_dish(uuid, uuid) from public, anon, authenticated, service_role;

revoke all on function public.update_dish_price(uuid, uuid, integer, integer),
  public.update_dish_availability(uuid, uuid, boolean, boolean),
  public.update_sold_out_visibility(uuid, boolean, boolean), public.read_live_dish_ids(uuid),
  public.save_first_dish_checked(uuid, uuid, uuid, text, text, text, text, integer, text, bigint, integer)
  from public, anon, authenticated, service_role;
grant execute on function public.update_dish_price(uuid, uuid, integer, integer),
  public.update_dish_availability(uuid, uuid, boolean, boolean),
  public.update_sold_out_visibility(uuid, boolean, boolean), public.read_live_dish_ids(uuid),
  public.save_first_dish_checked(uuid, uuid, uuid, text, text, text, text, integer, text, bigint, integer)
  to authenticated;

commit;
