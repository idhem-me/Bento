begin;

create function public.save_first_dish(
  target_restaurant uuid,
  target_category uuid,
  target_dish uuid,
  restaurant_name text,
  category_name text,
  dish_name text,
  dish_description text,
  dish_price_cents integer,
  new_slug text,
  expected_revision bigint
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  caller_id uuid := (select auth.uid());
  restaurant public.restaurants%rowtype;
  category public.categories%rowtype;
  dish public.dishes%rowtype;
  normalized_restaurant text := btrim(restaurant_name);
  normalized_category text := btrim(category_name);
  normalized_dish text := btrim(dish_name);
  normalized_description text := coalesce(dish_description, '');
begin
  if caller_id is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  if normalized_restaurant is null or normalized_restaurant !~ '[^[:space:]]'
    or normalized_category is null or normalized_category !~ '[^[:space:]]'
    or normalized_dish is null or normalized_dish !~ '[^[:space:]]'
    or dish_price_cents is null then
    raise exception 'Restaurant, category, dish and price are required' using errcode = '23514';
  end if;

  if target_dish is not null and target_category is null then
    raise exception 'An existing dish requires its category' using errcode = '22023';
  end if;

  if target_restaurant is null then
    if target_category is not null or target_dish is not null
      or expected_revision is not null or new_slug is null then
      raise exception 'Invalid arguments for a new restaurant' using errcode = '22023';
    end if;

    insert into public.restaurants (slug, name)
    values (new_slug, normalized_restaurant)
    returning * into restaurant;
  else
    if new_slug is not null then
      raise exception 'An existing restaurant keeps its slug' using errcode = '22023';
    end if;

    select * into restaurant
    from public.restaurants as owned
    where owned.id = target_restaurant and owned.owner_id = caller_id
    for update;

    if not found then
      raise exception 'Restaurant not accessible' using errcode = '42501';
    end if;

    if restaurant.draft_revision is distinct from expected_revision then
      raise exception 'Draft revision changed' using errcode = '40001';
    end if;

    if restaurant.name is distinct from normalized_restaurant then
      update public.restaurants set name = normalized_restaurant where id = restaurant.id;
    end if;
  end if;

  if target_category is null then
    insert into public.categories (restaurant_id, name)
    values (restaurant.id, normalized_category)
    returning * into category;
  else
    select * into category
    from public.categories as existing
    where existing.id = target_category and existing.restaurant_id = restaurant.id
      and existing.archived_at is null;

    if not found then
      raise exception 'Category not accessible in this restaurant' using errcode = '42501';
    end if;

    if category.name is distinct from normalized_category then
      update public.categories set name = normalized_category where id = category.id;
    end if;
  end if;

  if target_dish is null then
    insert into public.dishes (restaurant_id, category_id, name, description, price_cents)
    values (restaurant.id, category.id, normalized_dish, normalized_description, dish_price_cents);
  else
    select * into dish
    from public.dishes as existing
    where existing.id = target_dish and existing.restaurant_id = restaurant.id
      and existing.category_id = category.id and existing.archived_at is null;

    if not found then
      raise exception 'Dish not accessible in this category' using errcode = '42501';
    end if;

    if (dish.name, dish.description) is distinct from (normalized_dish, normalized_description) then
      update public.dishes
      set name = normalized_dish, description = normalized_description
      where id = dish.id;
    end if;

    -- Keep live price changes independent of editorial revisions.
    if dish.price_cents is distinct from dish_price_cents then
      update public.dishes set price_cents = dish_price_cents where id = dish.id;
    end if;
  end if;

  return restaurant.id;
end;
$$;

revoke all on function public.save_first_dish(uuid, uuid, uuid, text, text, text, text, integer, text, bigint)
  from public, anon, authenticated, service_role;
grant execute on function public.save_first_dish(uuid, uuid, uuid, text, text, text, text, integer, text, bigint)
  to authenticated;

commit;
