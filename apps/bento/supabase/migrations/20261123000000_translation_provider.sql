begin;

create function bento_private.claim_menu_translation_for_scope(target_restaurant uuid)
returns jsonb
language plpgsql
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
  where queue_state = 'leased' and attempts = 3 and run_at <= claim_time
    and (target_restaurant is null or restaurant_id = target_restaurant);

  if not exists (
    select 1 from bento_private.translation_texts as candidate
    where candidate.queue_state in ('queued', 'leased', 'quota') and candidate.run_at <= claim_time
      and (target_restaurant is null or candidate.restaurant_id = target_restaurant)
      and bento_private.translation_is_current(candidate)
  ) then
    return null;
  end if;

  -- All workers lock the same global row before selecting a job and reserving usage.
  -- Keep reservations for failed and expired leases because the provider may have billed them.
  insert into bento_private.translation_monthly_usage (month_start, scope_id)
  values (month_start_utc, global_scope) on conflict do nothing;
  select used_characters into global_used from bento_private.translation_monthly_usage
  where month_start = month_start_utc and scope_id = global_scope for update;

  loop
    select * into version from bento_private.translation_texts as candidate
    where candidate.queue_state in ('queued', 'leased', 'quota') and candidate.run_at <= claim_time
      and (target_restaurant is null or candidate.restaurant_id = target_restaurant)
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

create or replace function public.claim_menu_translation()
returns jsonb
language sql
security definer
set search_path = ''
as $$
  select bento_private.claim_menu_translation_for_scope(null::uuid);
$$;

create function public.claim_menu_translation_for_restaurant(target_restaurant uuid)
returns jsonb
language sql
strict
security definer
set search_path = ''
as $$
  select bento_private.claim_menu_translation_for_scope(target_restaurant);
$$;

create function public.fail_menu_translation(target_text uuid, claim_token uuid, failure_kind text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  version bento_private.translation_texts%rowtype;
begin
  if failure_kind is null or failure_kind not in ('invalid', 'configuration', 'quota') then
    raise exception 'Translation failure kind is invalid' using errcode = '22023';
  end if;

  select * into version from bento_private.translation_texts
  where id = target_text and queue_state = 'leased' and lease_token = claim_token
    and run_at > statement_timestamp() for update;
  if not found then
    return false;
  end if;
  if not bento_private.translation_is_current(version) then
    update bento_private.translation_texts
    set queue_state = 'failed', run_at = null, lease_token = null where id = version.id;
    return false;
  end if;

  -- A provider quota may reset on its own schedule. Regeneration can requeue the
  -- translation once the operator has verified provider access.
  update bento_private.translation_texts
  set queue_state = case when failure_kind = 'quota' then 'quota' else 'failed' end,
    run_at = case when failure_kind = 'quota' then 'infinity'::timestamptz end,
    lease_token = null
  where id = version.id;
  return true;
end;
$$;

revoke all on function bento_private.claim_menu_translation_for_scope(uuid),
  public.claim_menu_translation(), public.claim_menu_translation_for_restaurant(uuid),
  public.fail_menu_translation(uuid, uuid, text) from public, anon, authenticated, service_role;

grant execute on function public.claim_menu_translation(), public.claim_menu_translation_for_restaurant(uuid),
  public.fail_menu_translation(uuid, uuid, text) to service_role;

commit;
