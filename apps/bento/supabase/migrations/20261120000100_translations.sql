begin;

-- Each text version owns its queue state. The draft and each publication reference
-- a source version independently of the current catalogue rows.
create table bento_private.translation_texts (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants (id) on delete cascade,
  kind text not null check (kind in ('category', 'dish', 'set_menu')),
  item_id uuid not null,
  field text not null check (field = 'name' or (field = 'description' and kind <> 'category')),
  source text not null check (source ~ '[^[:space:]]'),
  in_draft boolean not null,
  english text check (english ~ '[^[:space:]]' and length(english) <= case field when 'name' then 320 else 8000 end),
  provenance text check (provenance in ('automatic', 'edited')),
  needs_review boolean not null default false,
  revision bigint not null default 0,
  queue_state text not null default 'queued' check (queue_state in ('queued', 'leased', 'failed', 'quota', 'idle')),
  run_at timestamptz default statement_timestamp(),
  created_at timestamptz not null default statement_timestamp(),
  attempts integer not null default 0 check (attempts between 0 and 3),
  lease_token uuid,
  unique (restaurant_id, id),
  check ((english is null) = (provenance is null)),
  check (not needs_review or (provenance is not distinct from 'edited')),
  check ((lease_token is not null) = (queue_state = 'leased')),
  check ((run_at is not null) = (queue_state in ('queued', 'leased', 'quota')))
);

create unique index translation_draft_fields on bento_private.translation_texts (restaurant_id, kind, item_id, field)
  where in_draft;
create index translation_ready on bento_private.translation_texts (run_at, created_at, id)
  where queue_state in ('queued', 'leased', 'quota');

create table bento_private.publication_translations (
  restaurant_id uuid not null,
  published_revision bigint not null,
  text_id uuid not null,
  primary key (restaurant_id, published_revision, text_id),
  foreign key (restaurant_id, published_revision)
    references bento_private.menu_publications (restaurant_id, draft_revision) on delete cascade,
  foreign key (restaurant_id, text_id)
    references bento_private.translation_texts (restaurant_id, id) on delete cascade
);

create index translation_publications_by_text on bento_private.publication_translations (restaurant_id, text_id);

-- The all-zero UUID is the global counter. UUIDs generated for restaurants are never zero.
create table bento_private.translation_monthly_usage (
  month_start date not null,
  scope_id uuid not null,
  used_characters integer not null default 0 check (used_characters >= 0),
  alert_reached_at timestamptz,
  primary key (month_start, scope_id)
);

revoke all on bento_private.translation_texts, bento_private.publication_translations,
  bento_private.translation_monthly_usage from public, anon, authenticated, service_role;

create view bento_private.translation_draft_items as
  select category.restaurant_id, 'category'::text as kind, category.id as item_id,
    category.name as item_name, null::text as description
  from public.categories as category where category.archived_at is null
  union all
  select dish.restaurant_id, 'dish', dish.id, dish.name, dish.description
  from public.dishes as dish
  join public.categories as category on category.id = dish.category_id and category.restaurant_id = dish.restaurant_id
  where dish.archived_at is null and category.archived_at is null
  union all
  select formula.restaurant_id, 'set_menu', formula.id, formula.name, formula.description
  from public.set_menus as formula where formula.archived_at is null;

revoke all on bento_private.translation_draft_items from public, anon, authenticated, service_role;

create function bento_private.publication_translation_items(categories jsonb, set_menus jsonb)
returns table (kind text, item_id uuid, item_name text, description text)
language sql
immutable
set search_path = ''
as $$
  select 'category'::text, (category ->> 'id')::uuid, category ->> 'name', null::text
  from jsonb_array_elements(categories) as category
  union all
  select 'dish', (dish ->> 'id')::uuid, dish ->> 'name', dish ->> 'description'
  from jsonb_array_elements(categories) as category
  cross join lateral jsonb_array_elements(category -> 'dishes') as dish
  union all
  select 'set_menu', (formula ->> 'id')::uuid, formula ->> 'name', formula ->> 'description'
  from jsonb_array_elements(set_menus) as formula;
$$;

create function bento_private.sync_translation_draft_field(
  restaurant uuid, item_kind text, item uuid, text_field text, french text
)
returns void
language plpgsql
set search_path = ''
as $$
declare
  prior bento_private.translation_texts%rowtype;
  keep_edit boolean;
begin
  select * into prior from bento_private.translation_texts
  where restaurant_id = restaurant and kind = item_kind and item_id = item and field = text_field and in_draft
  for update;

  if prior.source is not distinct from french then
    return;
  end if;

  update bento_private.translation_texts set in_draft = false where id = prior.id;
  if french is null or french !~ '[^[:space:]]' then
    return;
  end if;

  keep_edit := prior.provenance is not distinct from 'edited';
  insert into bento_private.translation_texts (
    restaurant_id, kind, item_id, field, source, in_draft,
    english, provenance, needs_review, queue_state, run_at
  ) values (
    restaurant, item_kind, item, text_field, french, true,
    case when keep_edit then prior.english end, case when keep_edit then 'edited' end, keep_edit,
    case when keep_edit then 'idle' else 'queued' end,
    case when not keep_edit then statement_timestamp() end
  );
end;
$$;

create function bento_private.sync_translation_draft_item()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform bento_private.sync_translation_draft_field(new.restaurant_id, tg_argv[0], new.id, 'name', new.name);
  if tg_argv[0] <> 'category' then
    perform bento_private.sync_translation_draft_field(new.restaurant_id, tg_argv[0], new.id, 'description', new.description);
  end if;
  return new;
end;
$$;

create trigger sync_translation_category after insert or update of name, archived_at on public.categories
  for each row execute function bento_private.sync_translation_draft_item('category');
create trigger sync_translation_dish after insert or update of name, description, archived_at on public.dishes
  for each row execute function bento_private.sync_translation_draft_item('dish');
create trigger sync_translation_set_menu after insert or update of name, description, archived_at on public.set_menus
  for each row execute function bento_private.sync_translation_draft_item('set_menu');

create function bento_private.capture_publication_translations(
  publication bento_private.menu_publications,
  backfill boolean default false
)
returns void
language plpgsql
set search_path = ''
as $$
declare
  source_field record;
  version_id uuid;
begin
  for source_field in
    select item.kind, item.item_id, field.name, field.french
    from bento_private.publication_translation_items(publication.categories, publication.set_menus) as item
    cross join lateral (values ('name', item.item_name), ('description', item.description)) as field(name, french)
    where field.french ~ '[^[:space:]]'
  loop
    select id into version_id from bento_private.translation_texts
    where restaurant_id = publication.restaurant_id and kind = source_field.kind and item_id = source_field.item_id
      and field = source_field.name and in_draft and source = source_field.french;

    if version_id is null then
      if not backfill then
        raise exception 'Publication translation source is missing' using errcode = '23514';
      end if;
      insert into bento_private.translation_texts (restaurant_id, kind, item_id, field, source, in_draft)
      values (publication.restaurant_id, source_field.kind, source_field.item_id, source_field.name, source_field.french, true)
      returning id into version_id;
    end if;

    insert into bento_private.publication_translations (restaurant_id, published_revision, text_id)
    values (publication.restaurant_id, publication.draft_revision, version_id);
  end loop;
end;
$$;

create function bento_private.sync_translation_publication()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  perform bento_private.capture_publication_translations(new);
  return new;
end;
$$;

create trigger sync_publication_translations after insert on bento_private.menu_publications
  for each row execute function bento_private.sync_translation_publication();

-- Bootstrap the active publication first so equal draft text reuses the same source.
select bento_private.capture_publication_translations(publication, true)
from public.restaurants as restaurant
join bento_private.menu_publications as publication
  on publication.restaurant_id = restaurant.id and publication.draft_revision = restaurant.published_revision;

-- Keep a draft source even for existing archived rows, should they later be restored.
select bento_private.sync_translation_draft_field(restaurant_id, 'category', id, 'name', name)
from public.categories;
select bento_private.sync_translation_draft_field(dish.restaurant_id, 'dish', dish.id, field.name, field.french)
from public.dishes as dish
cross join lateral (values ('name', dish.name), ('description', dish.description)) as field(name, french);
select bento_private.sync_translation_draft_field(formula.restaurant_id, 'set_menu', formula.id, field.name, field.french)
from public.set_menus as formula
cross join lateral (values ('name', formula.name), ('description', formula.description)) as field(name, french);

create function bento_private.translation_is_current(version bento_private.translation_texts)
returns boolean
language sql
stable
set search_path = ''
as $$
  select (version.in_draft and exists (
    select 1 from bento_private.translation_draft_items as draft
    where draft.restaurant_id = version.restaurant_id and draft.kind = version.kind and draft.item_id = version.item_id
      and case version.field when 'name' then draft.item_name else draft.description end = version.source
  )) or exists (
    select 1 from bento_private.publication_translations as published
    join public.restaurants as restaurant
      on restaurant.id = published.restaurant_id and restaurant.published_revision = published.published_revision
    where published.restaurant_id = version.restaurant_id and published.text_id = version.id
  );
$$;

create function public.read_menu_translations(target_restaurant uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  active_revision bigint;
begin
  select published_revision into active_revision from public.restaurants
  where id = target_restaurant and owner_id = (select auth.uid());
  if not found then
    raise exception 'Restaurant not accessible' using errcode = '42501';
  end if;

  return (
    with published_items as (
      select item.* from bento_private.menu_publications as publication
      cross join lateral bento_private.publication_translation_items(publication.categories, publication.set_menus) as item
      where publication.restaurant_id = target_restaurant and publication.draft_revision = active_revision
    )
    select coalesce(jsonb_agg(jsonb_build_object(
      'id', version.id, 'kind', version.kind, 'item_id', version.item_id,
      'item_name', coalesce(draft.item_name, published_item.item_name),
      'field', version.field, 'source', version.source, 'english', version.english,
      'status', case
        when version.queue_state in ('failed', 'quota') then version.queue_state
        when version.needs_review then 'needs_review'
        else coalesce(version.provenance, 'pending')
      end,
      'processing', version.queue_state in ('queued', 'leased'), 'needs_review', version.needs_review,
      'is_draft', draft.item_id is not null, 'is_published', published.text_id is not null,
      'revision', version.revision
    ) order by version.kind, coalesce(draft.item_name, published_item.item_name), version.item_id,
      version.field = 'name' desc, draft.item_id is not null desc), '[]'::jsonb)
    from bento_private.translation_texts as version
    left join bento_private.translation_draft_items as draft
      on version.in_draft and draft.restaurant_id = version.restaurant_id and draft.kind = version.kind
      and draft.item_id = version.item_id
      and case version.field when 'name' then draft.item_name else draft.description end = version.source
    left join bento_private.publication_translations as published
      on published.restaurant_id = version.restaurant_id and published.text_id = version.id
      and published.published_revision = active_revision
    left join published_items as published_item
      on published.text_id is not null and published_item.kind = version.kind and published_item.item_id = version.item_id
    where version.restaurant_id = target_restaurant and (draft.item_id is not null or published.text_id is not null)
  );
end;
$$;

create function public.update_menu_translation(
  target_restaurant uuid, target_text uuid, expected_revision bigint, action text, english_text text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  version bento_private.translation_texts%rowtype;
  normalized text := regexp_replace(english_text, '^[[:space:]]+|[[:space:]]+$', '', 'g');
begin
  perform bento_private.lock_catalogue_restaurant(target_restaurant);

  select * into version from bento_private.translation_texts
  where id = target_text and restaurant_id = target_restaurant
  for update;
  if not found or not bento_private.translation_is_current(version) then
    raise exception 'Translation not accessible' using errcode = '42501';
  end if;
  if version.revision is distinct from expected_revision then
    raise exception 'Translation revision changed' using errcode = '40001';
  end if;

  case action
    when 'save' then
      if normalized is null or normalized = '' or length(normalized) > (case version.field when 'name' then 320 else 8000 end) then
        raise exception 'English text is invalid' using errcode = '22023';
      end if;
    when 'confirm' then
      if not version.needs_review then
        raise exception 'There is no correction to review' using errcode = '22023';
      end if;
      normalized := version.english;
    when 'regenerate' then
      if version.queue_state not in ('queued', 'leased') then
        update bento_private.translation_texts
        set queue_state = 'queued', run_at = statement_timestamp(), attempts = 0, revision = revision + 1
        where id = version.id;
      end if;
      return;
    else
      raise exception 'Translation action is invalid' using errcode = '22023';
  end case;

  update bento_private.translation_texts
  set english = normalized, provenance = 'edited', needs_review = false, revision = revision + 1,
    queue_state = 'idle', run_at = null, lease_token = null, attempts = 0
  where id = version.id;
end;
$$;

create function public.read_published_menu_en(target_slug text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with live as materialized (select public.read_published_menu(target_slug) as menu)
  select live.menu || jsonb_build_object('translations', coalesce((
    select jsonb_object_agg(
      version.kind || ':' || version.item_id || ':' || version.field,
      jsonb_build_object('english', version.english, 'needs_review', version.needs_review)
    )
    from public.restaurants as restaurant
    join bento_private.publication_translations as published
      on published.restaurant_id = restaurant.id and published.published_revision = restaurant.published_revision
    join bento_private.translation_texts as version
      on version.restaurant_id = published.restaurant_id and version.id = published.text_id
    join bento_private.publication_translation_items(live.menu -> 'categories', live.menu -> 'set_menus') as visible
      on visible.kind = version.kind and visible.item_id = version.item_id
    where restaurant.slug = target_slug and version.english is not null
  ), '{}'::jsonb)) from live where live.menu is not null;
$$;

create function public.claim_menu_translation()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  global_scope constant uuid := '00000000-0000-0000-0000-000000000000';
  claim_time timestamptz := statement_timestamp();
  month_start_utc date := date_trunc('month', claim_time at time zone 'UTC')::date;
  next_month timestamptz := (month_start_utc + interval '1 month') at time zone 'UTC';
  version bento_private.translation_texts%rowtype;
  global_used integer;
  restaurant_used integer;
  character_count integer;
  global_alert boolean;
  token uuid;
begin
  update bento_private.translation_texts
  set queue_state = 'failed', run_at = null, lease_token = null
  where queue_state = 'leased' and attempts = 3 and run_at <= claim_time;

  if not exists (
    select 1 from bento_private.translation_texts as candidate
    where candidate.queue_state in ('queued', 'leased', 'quota') and candidate.run_at <= claim_time
      and bento_private.translation_is_current(candidate)
  ) then
    return null;
  end if;

  -- Claims lock the global row before selecting a job or reserving restaurant usage.
  -- Failed and expired leases may have been billed, so the reservation is never refunded.
  insert into bento_private.translation_monthly_usage (month_start, scope_id)
  values (month_start_utc, global_scope) on conflict do nothing;
  select used_characters into global_used from bento_private.translation_monthly_usage
  where month_start = month_start_utc and scope_id = global_scope for update;

  loop
    select * into version from bento_private.translation_texts as candidate
    where candidate.queue_state in ('queued', 'leased', 'quota') and candidate.run_at <= claim_time
      and bento_private.translation_is_current(candidate)
    order by candidate.run_at, candidate.created_at, candidate.id
    for update skip locked limit 1;
    if not found then
      return null;
    end if;

    character_count := length(version.source);
    select used_characters into restaurant_used from bento_private.translation_monthly_usage
    where month_start = month_start_utc and scope_id = version.restaurant_id;
    if global_used + character_count > 1500000 or coalesce(restaurant_used, 0) + character_count > 15000 then
      update bento_private.translation_texts
      set queue_state = 'quota', run_at = next_month, lease_token = null
      where id = version.id;
      continue;
    end if;

    global_alert := global_used < 1200000 and global_used + character_count >= 1200000;
    update bento_private.translation_monthly_usage
    set used_characters = global_used + character_count,
      alert_reached_at = case when global_alert then claim_time else alert_reached_at end
    where month_start = month_start_utc and scope_id = global_scope;

    insert into bento_private.translation_monthly_usage as usage (month_start, scope_id, used_characters)
    values (month_start_utc, version.restaurant_id, character_count)
    on conflict (month_start, scope_id) do update
    set used_characters = usage.used_characters + excluded.used_characters;

    token := gen_random_uuid();
    update bento_private.translation_texts
    set queue_state = 'leased', lease_token = token, run_at = claim_time + interval '2 minutes', attempts = attempts + 1
    where id = version.id;

    return jsonb_build_object('id', version.id, 'token', token, 'source', version.source, 'global_alert', global_alert);
  end loop;
end;
$$;

create function public.finish_menu_translation(target_text uuid, claim_token uuid, translated_text text default null)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  version bento_private.translation_texts%rowtype;
  normalized text := regexp_replace(translated_text, '^[[:space:]]+|[[:space:]]+$', '', 'g');
begin
  select * into version from bento_private.translation_texts
  where id = target_text and lease_token = claim_token and run_at > statement_timestamp() for update;
  if not found then
    return false;
  end if;
  if not bento_private.translation_is_current(version) then
    update bento_private.translation_texts
    set queue_state = 'failed', run_at = null, lease_token = null where id = version.id;
    return false;
  end if;
  if normalized is null or normalized = '' or length(normalized) > (case version.field when 'name' then 320 else 8000 end) then
    update bento_private.translation_texts
    set queue_state = case when attempts < 3 then 'queued' else 'failed' end,
      run_at = case when attempts < 3 then statement_timestamp() + interval '30 seconds' * attempts end,
      lease_token = null
    where id = version.id;
    return true;
  end if;

  update bento_private.translation_texts
  set english = normalized, provenance = 'automatic', needs_review = false, revision = revision + 1,
    queue_state = 'idle', run_at = null, lease_token = null
  where id = version.id;
  return true;
end;
$$;

revoke all on function bento_private.publication_translation_items(jsonb, jsonb),
  bento_private.sync_translation_draft_field(uuid, text, uuid, text, text), bento_private.sync_translation_draft_item(),
  bento_private.capture_publication_translations(bento_private.menu_publications, boolean),
  bento_private.sync_translation_publication(), bento_private.translation_is_current(bento_private.translation_texts)
  from public, anon, authenticated, service_role;

revoke all on function public.read_menu_translations(uuid),
  public.update_menu_translation(uuid, uuid, bigint, text, text), public.read_published_menu_en(text),
  public.claim_menu_translation(), public.finish_menu_translation(uuid, uuid, text)
  from public, anon, authenticated, service_role;

grant execute on function public.read_menu_translations(uuid),
  public.update_menu_translation(uuid, uuid, bigint, text, text) to authenticated;
grant execute on function public.read_published_menu_en(text) to anon, authenticated;
grant execute on function public.claim_menu_translation(), public.finish_menu_translation(uuid, uuid, text) to service_role;

commit;
