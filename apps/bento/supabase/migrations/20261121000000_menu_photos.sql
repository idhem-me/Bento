begin;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('menu-photos', 'menu-photos', false, 5242880, array['image/webp']);

-- A later permissive policy for another bucket must not grant raw access to these photos.
create policy menu_photos_server_only on storage.objects as restrictive
for all to anon, authenticated
using (bucket_id <> 'menu-photos')
with check (bucket_id <> 'menu-photos');

create table bento_private.menu_photo_assets (
  id uuid primary key,
  restaurant_id uuid not null references public.restaurants (id),
  width integer not null check (width between 1 and 1600),
  height integer not null check (height between 1 and 1600),
  unique (restaurant_id, id)
);

create table bento_private.draft_menu_photos (
  restaurant_id uuid not null references public.restaurants (id),
  dish_id uuid references public.dishes (id) on delete cascade,
  photo_id uuid not null,
  alt_fr text check (length(alt_fr) <= 200),
  alt_en text check (length(alt_en) <= 200),
  unique nulls not distinct (restaurant_id, dish_id),
  foreign key (restaurant_id, photo_id) references bento_private.menu_photo_assets (restaurant_id, id)
);

revoke all on bento_private.menu_photo_assets, bento_private.draft_menu_photos
  from public, anon, authenticated, service_role;

alter table bento_private.menu_publications
  add column restaurant_photo jsonb,
  add column dish_photos jsonb not null default '{}'::jsonb;

create function bento_private.draft_menu_photo_projection(target_restaurant uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  with photos as (
    select draft.dish_id, jsonb_build_object(
      'id', asset.id, 'width', asset.width, 'height', asset.height,
      'alt_fr', draft.alt_fr, 'alt_en', draft.alt_en
    ) as photo
    from bento_private.draft_menu_photos as draft
    join bento_private.menu_photo_assets as asset
      on asset.restaurant_id = draft.restaurant_id and asset.id = draft.photo_id
    where draft.restaurant_id = target_restaurant and (
      draft.dish_id is null or exists (
        select 1 from public.dishes as dish
        join public.categories as category
          on category.id = dish.category_id and category.restaurant_id = dish.restaurant_id
        where dish.id = draft.dish_id and dish.restaurant_id = draft.restaurant_id
          and dish.archived_at is null and category.archived_at is null
      )
    )
  )
  select jsonb_build_object(
    'restaurant', (select photo from photos where dish_id is null),
    'dishes', coalesce((select jsonb_object_agg(dish_id, photo) from photos where dish_id is not null), '{}'::jsonb)
  );
$$;

create function public.read_draft_photos(target_restaurant uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.restaurants where id = target_restaurant and owner_id = (select auth.uid())
  ) then
    raise exception 'Restaurant not accessible' using errcode = '42501';
  end if;
  return bento_private.draft_menu_photo_projection(target_restaurant);
end;
$$;

create function public.set_menu_photo(
  owner_user uuid, target_restaurant uuid, target_dish uuid, expected_revision bigint,
  photo_action text, target_photo uuid, photo_width integer, photo_height integer, alt_fr text, alt_en text
)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  revision bigint;
  current_photo bento_private.draft_menu_photos%rowtype;
  french text := nullif(regexp_replace(alt_fr, '^[[:space:]]+|[[:space:]]+$', '', 'g'), '');
  english text := nullif(regexp_replace(alt_en, '^[[:space:]]+|[[:space:]]+$', '', 'g'), '');
begin
  select restaurant.draft_revision into revision from public.restaurants as restaurant
  where restaurant.id = target_restaurant and restaurant.owner_id = owner_user
  for update;
  if not found then
    raise exception 'Restaurant not accessible' using errcode = '42501';
  end if;

  if target_dish is not null and not exists (
    select 1 from public.dishes as dish
    join public.categories as category
      on category.id = dish.category_id and category.restaurant_id = dish.restaurant_id
    where dish.id = target_dish and dish.restaurant_id = target_restaurant
      and dish.archived_at is null and category.archived_at is null
  ) then
    raise exception 'Dish not accessible' using errcode = '42501';
  end if;
  if revision is distinct from expected_revision then
    raise exception 'Draft revision changed' using errcode = '40001';
  end if;
  if length(french) > 200 or length(english) > 200 then
    raise exception 'Invalid photo description' using errcode = '22023';
  end if;

  select * into current_photo from bento_private.draft_menu_photos as draft
  where draft.restaurant_id = target_restaurant and draft.dish_id is not distinct from target_dish;

  case photo_action
    when 'upload' then
      if target_photo is null or photo_width is null or photo_height is null
        or photo_width not between 1 and 1600 or photo_height not between 1 and 1600 then
        raise exception 'Invalid photo dimensions or identifier' using errcode = '22023';
      end if;
      if not exists (
        select 1 from storage.objects where bucket_id = 'menu-photos' and name = target_photo::text || '.webp'
      ) then
        raise exception 'Photo file not found' using errcode = '22023';
      end if;

      insert into bento_private.menu_photo_assets (id, restaurant_id, width, height)
      values (target_photo, target_restaurant, photo_width, photo_height);

      insert into bento_private.draft_menu_photos (restaurant_id, dish_id, photo_id, alt_fr, alt_en)
      values (target_restaurant, target_dish, target_photo, french, english)
      on conflict (restaurant_id, dish_id) do update
      set photo_id = excluded.photo_id, alt_fr = excluded.alt_fr, alt_en = excluded.alt_en;
    when 'describe' then
      if current_photo.photo_id is null or current_photo.photo_id is distinct from target_photo then
        raise exception 'Photo not accessible' using errcode = '42501';
      end if;
      if (current_photo.alt_fr, current_photo.alt_en) is not distinct from (french, english) then
        return revision;
      end if;
      update bento_private.draft_menu_photos as draft set alt_fr = french, alt_en = english
      where draft.restaurant_id = target_restaurant and draft.dish_id is not distinct from target_dish;
    when 'remove' then
      if current_photo.photo_id is null then
        return revision;
      end if;
      if target_photo is not null and current_photo.photo_id is distinct from target_photo then
        raise exception 'Photo not accessible' using errcode = '42501';
      end if;
      delete from bento_private.draft_menu_photos as draft
      where draft.restaurant_id = target_restaurant and draft.dish_id is not distinct from target_dish;
    else
      raise exception 'Invalid photo action' using errcode = '22023';
  end case;

  update public.restaurants set draft_revision = draft_revision + 1
  where id = target_restaurant returning draft_revision into revision;
  return revision;
end;
$$;

create function bento_private.snapshot_menu_photos()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  photos jsonb := bento_private.draft_menu_photo_projection(new.restaurant_id);
begin
  -- publish_menu holds the restaurant row lock until it activates this revision.
  new.restaurant_photo := nullif(photos -> 'restaurant', 'null'::jsonb);
  select coalesce(jsonb_object_agg(dish.id, photos -> 'dishes' -> dish.id), '{}'::jsonb)
  into new.dish_photos
  from jsonb_array_elements(new.categories) as category(item)
  cross join lateral jsonb_array_elements(category.item -> 'dishes') as published(item)
  cross join lateral (values (published.item ->> 'id')) as dish(id)
  where photos -> 'dishes' ? dish.id;
  return new;
end;
$$;

create trigger snapshot_menu_photos before insert on bento_private.menu_publications
for each row execute function bento_private.snapshot_menu_photos();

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
    'practical_info', publication.practical_info,
    'photo', publication.restaurant_photo,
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
            'is_vegan', coalesce(dish.item -> 'is_vegan', 'false'::jsonb),
            'photo', publication.dish_photos -> (dish.item ->> 'id')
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

create function public.can_read_public_photo(target_slug text, target_photo uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.restaurants as restaurant
    join bento_private.menu_publications as publication
      on publication.restaurant_id = restaurant.id and publication.draft_revision = restaurant.published_revision
    where restaurant.slug = target_slug and (
      publication.restaurant_photo ->> 'id' = target_photo::text or exists (
        select 1 from jsonb_each(publication.dish_photos) as photo(dish_id, item)
        join public.dishes as live on live.id = photo.dish_id::uuid and live.restaurant_id = restaurant.id
        where photo.item ->> 'id' = target_photo::text and (live.is_available or restaurant.show_sold_out)
      )
    )
  );
$$;

revoke all on function bento_private.draft_menu_photo_projection(uuid), bento_private.snapshot_menu_photos(),
  public.read_draft_photos(uuid), public.set_menu_photo(uuid, uuid, uuid, bigint, text, uuid, integer, integer, text, text),
  public.can_read_public_photo(text, uuid) from public, anon, authenticated, service_role;
grant execute on function public.read_draft_photos(uuid) to authenticated;
grant execute on function public.set_menu_photo(uuid, uuid, uuid, bigint, text, uuid, integer, integer, text, text)
  to service_role;
grant execute on function public.can_read_public_photo(text, uuid) to anon, authenticated;

commit;
