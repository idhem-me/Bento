begin;

alter table public.restaurants add column practical_info jsonb not null
  default '{"address":null,"phone":null,"website":null,"timezone":null,"days":[]}'::jsonb;
alter table bento_private.menu_publications add column practical_info jsonb not null
  default '{"address":null,"phone":null,"website":null,"timezone":null,"days":[]}'::jsonb;

create function bento_private.normalize_practical_info(payload jsonb)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  field_name text;
  field_value text;
  fields jsonb := '{}'::jsonb;
  host_and_port text[];
  zone text;
  day_value jsonb;
  day_number integer;
  used_days integer[] := '{}';
  day_detail text;
  day_state text;
  slots jsonb;
  slot_value jsonb;
  normalized_days jsonb := '[]'::jsonb;
  ordering_conflict integer;
begin
  if jsonb_typeof(payload) is distinct from 'object' or pg_column_size(payload) > 32768 then
    raise exception 'Invalid practical information' using errcode = '22023';
  end if;
  if payload - array['address', 'phone', 'website', 'timezone', 'days'] <> '{}'::jsonb then
    raise exception 'Invalid practical information' using errcode = '22023';
  end if;

  foreach field_name in array array['address', 'phone', 'website', 'timezone'] loop
    if coalesce(jsonb_typeof(payload -> field_name), 'null') not in ('string', 'null') then
      raise exception 'Invalid practical information field' using errcode = '22023', detail = field_name;
    end if;
    field_value := nullif(regexp_replace(payload ->> field_name, '^[[:space:]]+|[[:space:]]+$', '', 'g'), '');
    fields := fields || jsonb_build_object(field_name, field_value);
    if field_value is null then
      continue;
    end if;

    case field_name
      when 'address' then
        if length(field_value) > 500 or translate(field_value, E'\r\n\t', '') ~ '[[:cntrl:]]' then
          raise exception 'Invalid address' using errcode = '22023', detail = field_name;
        end if;
      when 'phone' then
        if length(field_value) > 40 or field_value !~ '^\+?[0-9 .()-]+$'
          or length(regexp_replace(field_value, '[^0-9]', '', 'g')) not between 7 and 15 then
          raise exception 'Invalid telephone number' using errcode = '22023', detail = field_name;
        end if;
      when 'website' then
        -- Accept ASCII DNS names (including punycode) and IP literals, with no user info.
        if length(field_value) > 2048 or field_value ~ '[[:space:][:cntrl:]]'
          or strpos(field_value, chr(92)) > 0 then
          raise exception 'Invalid HTTPS website' using errcode = '22023', detail = field_name;
        end if;
        host_and_port := regexp_match(field_value,
          '^https://(\[[0-9a-f:.]+\]|(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)*[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.?)(?::([0-9]{1,5}))?(?:[/?#]|$)', 'i');
        if host_and_port is null or length(host_and_port[1]) > 253
          or host_and_port[2]::integer not between 1 and 65535 then
          raise exception 'Invalid HTTPS website' using errcode = '22023', detail = field_name;
        end if;
        if left(host_and_port[1], 1) = '[' then
          begin
            if family(trim(both '[]' from host_and_port[1])::inet) <> 6 then
              raise exception 'Invalid HTTPS website' using errcode = '22023', detail = field_name;
            end if;
          exception when invalid_text_representation then
            raise exception 'Invalid HTTPS website' using errcode = '22023', detail = field_name;
          end;
        elsif host_and_port[1] ~* '(^|\.)([0-9]+|0x[0-9a-f]*)\.?$' then
          -- Browsers interpret a numeric final label as IPv4, not as an ordinary DNS name.
          if host_and_port[1] !~ '^(?:0|[1-9][0-9]{0,2})(?:\.(?:0|[1-9][0-9]{0,2})){3}$' then
            raise exception 'Invalid HTTPS website' using errcode = '22023', detail = field_name;
          end if;
          begin
            perform host_and_port[1]::inet;
          exception when invalid_text_representation then
            raise exception 'Invalid HTTPS website' using errcode = '22023', detail = field_name;
          end;
        end if;
      when 'timezone' then
        if length(field_value) > 100
          or (field_value <> 'UTC' and (strpos(field_value, '/') = 0 or not exists (
            select 1 from pg_catalog.pg_timezone_names where name = field_value
          ))) then
          raise exception 'Invalid time zone' using errcode = '22023', detail = field_name;
        end if;
    end case;
  end loop;

  zone := fields ->> 'timezone';
  if payload ? 'days' and jsonb_typeof(payload -> 'days') is distinct from 'array' then
    raise exception 'Invalid weekly schedule' using errcode = '22023', detail = 'days';
  end if;
  if jsonb_array_length(payload -> 'days') > 7 then
    raise exception 'Invalid weekly schedule' using errcode = '22023', detail = 'days';
  end if;
  if jsonb_array_length(payload -> 'days') > 0 and zone is null then
    raise exception 'Invalid time zone' using errcode = '22023', detail = 'timezone';
  end if;

  for day_value in select value from jsonb_array_elements(payload -> 'days') loop
    if jsonb_typeof(day_value) is distinct from 'object'
      or jsonb_typeof(day_value -> 'day') is distinct from 'number'
      or (day_value ->> 'day') !~ '^[1-7]$' then
      raise exception 'Invalid schedule day' using errcode = '22023', detail = 'days';
    end if;
    day_number := (day_value ->> 'day')::integer;
    day_detail := 'day' || day_number;
    day_state := day_value ->> 'state';
    slots := day_value -> 'slots';
    if day_number = any(used_days) or day_state is null or day_state not in ('open', 'closed')
      or jsonb_typeof(slots) is distinct from 'array'
      or day_value - array['day', 'state', 'slots'] <> '{}'::jsonb then
      raise exception 'Invalid schedule day' using errcode = '22023', detail = day_detail;
    end if;
    used_days := array_append(used_days, day_number);
    if (day_state = 'closed' and jsonb_array_length(slots) <> 0)
      or (day_state = 'open' and jsonb_array_length(slots) not between 1 and 8) then
      raise exception 'Invalid number of schedule slots' using errcode = '22023', detail = day_detail;
    end if;

    for slot_value in select value from jsonb_array_elements(slots) loop
      if jsonb_typeof(slot_value) is distinct from 'object'
        or jsonb_typeof(slot_value -> 'start') is distinct from 'string'
        or jsonb_typeof(slot_value -> 'end') is distinct from 'string'
        or jsonb_typeof(slot_value -> 'overnight') is distinct from 'boolean'
        or slot_value - array['start', 'end', 'overnight'] <> '{}'::jsonb
        or (slot_value ->> 'start') !~ '^(?:[01][0-9]|2[0-3]):[0-5][0-9]$'
        or (slot_value ->> 'end') !~ '^(?:[01][0-9]|2[0-3]):[0-5][0-9]$' then
        raise exception 'Invalid schedule slot' using errcode = '22023', detail = day_detail;
      end if;
      if (case when (slot_value ->> 'overnight')::boolean
        then (slot_value ->> 'start')::time <= (slot_value ->> 'end')::time
        else (slot_value ->> 'start')::time >= (slot_value ->> 'end')::time
      end) then
        raise exception 'Invalid schedule slot order' using errcode = '22023', detail = day_detail;
      end if;
    end loop;

    select coalesce(jsonb_agg(value order by value ->> 'start'), '[]'::jsonb)
    into slots from jsonb_array_elements(slots);
    normalized_days := normalized_days || jsonb_build_array(
      jsonb_build_object('day', day_number, 'state', day_state, 'slots', slots)
    );
  end loop;

  -- Compare weekly intervals and their shifted neighbors to catch Sunday/Monday overlap.
  with intervals as (
    select (day ->> 'day')::integer as day,
      ((day ->> 'day')::integer - 1) * 86400 + extract(epoch from (slot ->> 'start')::time) as starts,
      ((day ->> 'day')::integer - 1 + ((slot ->> 'overnight')::boolean)::integer) * 86400
        + extract(epoch from (slot ->> 'end')::time) as ends,
      row_number() over () as id
    from jsonb_array_elements(normalized_days) as day
    cross join lateral jsonb_array_elements(day -> 'slots') as slot
  )
  select least(first.day, second.day) into ordering_conflict
  from intervals as first
  join intervals as second on first.id < second.id
  cross join (values (-604800), (0), (604800)) as week_shift(seconds)
  where first.starts < second.ends + week_shift.seconds
    and second.starts + week_shift.seconds < first.ends
  order by least(first.day, second.day)
  limit 1;
  if found then
    raise exception 'Schedule slots overlap' using errcode = '22023', detail = 'day' || ordering_conflict;
  end if;

  return fields || jsonb_build_object('days', (
    select coalesce(jsonb_agg(value order by (value ->> 'day')::integer), '[]'::jsonb)
    from jsonb_array_elements(normalized_days)
  ));
end;
$$;

create function public.save_practical_info(
  target_restaurant uuid, expected_revision bigint, practical_info jsonb
)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  revision bigint := bento_private.lock_catalogue_restaurant(target_restaurant);
  normalized jsonb := bento_private.normalize_practical_info(practical_info);
begin
  if normalized = (select restaurant.practical_info from public.restaurants as restaurant where id = target_restaurant) then
    return revision;
  end if;
  if revision is distinct from expected_revision then
    raise exception 'Draft revision changed' using errcode = '40001';
  end if;
  update public.restaurants
  set practical_info = normalized, draft_revision = draft_revision + 1
  where id = target_restaurant
  returning draft_revision into revision;
  return revision;
end;
$$;

create function bento_private.snapshot_practical_info()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- publish_menu holds the restaurant row lock while inserting the snapshot.
  select practical_info into new.practical_info from public.restaurants where id = new.restaurant_id;
  return new;
end;
$$;

create trigger snapshot_practical_info before insert on bento_private.menu_publications
for each row execute function bento_private.snapshot_practical_info();

revoke all on function bento_private.normalize_practical_info(jsonb),
  bento_private.snapshot_practical_info(), public.save_practical_info(uuid, bigint, jsonb)
  from public, anon, authenticated, service_role;
grant execute on function public.save_practical_info(uuid, bigint, jsonb) to authenticated;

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
