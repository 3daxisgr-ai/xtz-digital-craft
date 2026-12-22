-- ============ 1. Admin security settings (service-role only) ============
create table public.admin_security_settings (
  id integer primary key default 1 check (id = 1),
  fallback_password_enabled boolean not null default true,
  fallback_disabled_at timestamptz,
  fallback_disabled_by text,
  updated_at timestamptz not null default now()
);
revoke all on public.admin_security_settings from public, anon, authenticated;
grant all on public.admin_security_settings to service_role;
alter table public.admin_security_settings enable row level security;
insert into public.admin_security_settings (id) values (1);

-- ============ 2. Rate limiter (hashed keys only, atomic, self-cleaning) ============
create table public.rate_limits (
  bucket text not null,
  key_hash text not null,
  window_start timestamptz not null,
  hits integer not null default 0,
  primary key (bucket, key_hash, window_start)
);
create index rate_limits_window_idx on public.rate_limits (window_start);
revoke all on public.rate_limits from public, anon, authenticated;
grant all on public.rate_limits to service_role;
alter table public.rate_limits enable row level security;

create function public.rate_limit_hit(_bucket text, _key_hash text, _window_seconds integer, _max integer, _increment boolean default true)
returns table(allowed boolean, current_hits integer, retry_after integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  w timestamptz;
  n integer;
  wait integer;
begin
  if _window_seconds < 1 or _max < 1 then
    raise exception 'invalid rate limit';
  end if;
  w := to_timestamp(floor(extract(epoch from now()) / _window_seconds) * _window_seconds);
  wait := greatest(1, ceil(extract(epoch from (w + make_interval(secs => _window_seconds) - now())))::integer);
  if _increment then
    insert into public.rate_limits as r (bucket, key_hash, window_start, hits)
    values (_bucket, _key_hash, w, 1)
    on conflict (bucket, key_hash, window_start) do update set hits = r.hits + 1
    returning r.hits into n;
    if random() < 0.02 then
      delete from public.rate_limits rl where rl.window_start < now() - interval '2 days';
    end if;
    return query select n <= _max, n, case when n <= _max then 0 else wait end;
  else
    select r.hits into n from public.rate_limits r
     where r.bucket = _bucket and r.key_hash = _key_hash and r.window_start = w;
    n := coalesce(n, 0);
    return query select n < _max, n, case when n < _max then 0 else wait end;
  end if;
end;
$$;
revoke all on function public.rate_limit_hit(text, text, integer, integer, boolean) from public, anon, authenticated;
grant execute on function public.rate_limit_hit(text, text, integer, integer, boolean) to service_role;

-- ============ 3. System health ============
create table public.system_health (
  component text primary key,
  ok boolean,
  consecutive_failures integer not null default 0,
  last_success_at timestamptz,
  last_failure_at timestamptz,
  last_error text,
  next_attempt_at timestamptz,
  alert_open boolean not null default false,
  last_alert_at timestamptz,
  updated_at timestamptz not null default now()
);
revoke all on public.system_health from public, anon, authenticated;
grant all on public.system_health to service_role;
alter table public.system_health enable row level security;
insert into public.system_health (component) values ('mailbox'), ('notion'), ('email'), ('jobs');

-- ============ 4. Automations ============
create table public.automations (
  key text primary key,
  enabled boolean not null default false,
  enabled_at timestamptz,
  delay_days integer,
  emails_customer boolean not null default false,
  position integer not null default 0,
  updated_by text,
  updated_at timestamptz not null default now()
);
revoke all on public.automations from public, anon, authenticated;
grant all on public.automations to service_role;
alter table public.automations enable row level security;
insert into public.automations (key, enabled, enabled_at, delay_days, emails_customer, position) values
  ('draft_offer', true, now(), null, false, 1),
  ('offer_reminder', false, null, 3, true, 2),
  ('offer_final_reminder', false, null, 7, true, 3),
  ('acceptance_production', true, now(), null, false, 4),
  ('shipping_prompt', true, now(), null, false, 5),
  ('review_request', false, null, 5, true, 6);

create table public.automation_log (
  id uuid primary key default gen_random_uuid(),
  idempotency_key text not null unique,
  automation text not null,
  order_id uuid,
  order_code text,
  status text not null default 'running' check (status in ('running', 'done', 'failed', 'skipped')),
  attempts integer not null default 1,
  detail text,
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index automation_log_created_idx on public.automation_log (created_at desc);
create index automation_log_automation_idx on public.automation_log (automation, created_at desc);
create index automation_log_order_idx on public.automation_log (order_id);
revoke all on public.automation_log from public, anon, authenticated;
grant all on public.automation_log to service_role;
alter table public.automation_log enable row level security;

create table public.automation_state (
  id integer primary key default 1 check (id = 1),
  lock_until timestamptz,
  last_run_at timestamptz,
  last_ok boolean,
  last_error text
);
revoke all on public.automation_state from public, anon, authenticated;
grant all on public.automation_state to service_role;
alter table public.automation_state enable row level security;
insert into public.automation_state (id) values (1);

-- ============ 5. Offer response links (hashed, expiring, single use) ============
create table public.offer_response_links (
  id uuid primary key default gen_random_uuid(),
  token_hash text not null unique,
  document_id uuid not null references public.admin_documents(id) on delete cascade,
  order_id uuid not null,
  purpose text not null default 'offer_response' check (purpose = 'offer_response'),
  expires_at timestamptz not null,
  used_at timestamptz,
  decision text check (decision in ('accepted', 'declined')),
  note text,
  created_at timestamptz not null default now()
);
create index offer_response_links_document_idx on public.offer_response_links (document_id);
create index offer_response_links_order_idx on public.offer_response_links (order_id);
revoke all on public.offer_response_links from public, anon, authenticated;
grant all on public.offer_response_links to service_role;
alter table public.offer_response_links enable row level security;

-- ============ 6. Email requests kept in the site ============
alter table public.mail_sync_requests
  add column if not exists customer_name text,
  add column if not exists status text,
  add column if not exists reply_state text,
  add column if not exists received_at timestamptz,
  add column if not exists last_activity_at timestamptz,
  add column if not exists last_customer_at timestamptz,
  add column if not exists last_reply_at timestamptz;
alter table public.mail_sync_messages
  add column if not exists request_id uuid references public.mail_sync_requests(id) on delete set null;
create index if not exists mail_sync_messages_request_idx on public.mail_sync_messages (request_id);
create index if not exists mail_sync_requests_activity_idx on public.mail_sync_requests (last_activity_at desc);

do $$
declare c text;
begin
  for c in select conname from pg_constraint
            where conrelid = 'public.mail_sync_runs'::regclass and contype = 'c'
              and pg_get_constraintdef(oid) like '%mode = ANY%' loop
    execute format('alter table public.mail_sync_runs drop constraint %I', c);
  end loop;
  for c in select conname from pg_constraint
            where conrelid = 'public.mail_sync_messages'::regclass and contype = 'c'
              and pg_get_constraintdef(oid) like '%status = ANY%' loop
    execute format('alter table public.mail_sync_messages drop constraint %I', c);
  end loop;
end $$;
alter table public.mail_sync_runs add constraint mail_sync_runs_mode_check
  check (mode in ('dry', 'live', 'probe', 'history_preview', 'history', 'reconcile', 'reconcile_preview', 'site_intake'));
alter table public.mail_sync_messages add constraint mail_sync_messages_status_check
  check (status in ('processing', 'synced', 'manual_review', 'skipped', 'failed', 'stored'));

-- ============ 7. Notifications link to their order ============
alter table public.admin_notifications
  add column if not exists order_code text,
  add column if not exists kind text,
  add column if not exists link text;

-- ============ 8. Align admin policies on the private role check ============
grant execute on function private.has_role(uuid, public.app_role) to authenticated;

drop policy if exists proformas_admin_all on public.proformas;
create policy proformas_admin_all on public.proformas for all to authenticated
  using ((select private.has_role((select auth.uid()), 'admin'::public.app_role)))
  with check ((select private.has_role((select auth.uid()), 'admin'::public.app_role)));

drop policy if exists proforma_lines_admin_all on public.proforma_lines;
create policy proforma_lines_admin_all on public.proforma_lines for all to authenticated
  using ((select private.has_role((select auth.uid()), 'admin'::public.app_role)))
  with check ((select private.has_role((select auth.uid()), 'admin'::public.app_role)));

drop policy if exists quote_decisions_admin_all on public.quote_decisions;
create policy quote_decisions_admin_all on public.quote_decisions for all to authenticated
  using ((select private.has_role((select auth.uid()), 'admin'::public.app_role)))
  with check ((select private.has_role((select auth.uid()), 'admin'::public.app_role)));

drop policy if exists proformas_bucket_admin_all on storage.objects;
create policy proformas_bucket_admin_all on storage.objects for all to authenticated
  using (bucket_id = 'proformas' and (select private.has_role((select auth.uid()), 'admin'::public.app_role)))
  with check (bucket_id = 'proformas' and (select private.has_role((select auth.uid()), 'admin'::public.app_role)));

-- ============ 9. Defence in depth: no direct table access for signed-out visitors ============
revoke all on all tables in schema public from anon;
grant select (id, customer_name, rating, comment, photo_path, approved, created_at) on public.reviews to anon;

-- ============ 10. Run history clean-up ============
create function public.mail_sync_prune_runs()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare n integer;
begin
  with ranked as (
    select r.id, r.ok,
           row_number() over (partition by coalesce(r.error, ''), date_trunc('day', r.started_at) order by r.started_at) as rn
      from public.mail_sync_runs r
     where r.started_at < now() - interval '30 days' and r.approved_at is null
  )
  delete from public.mail_sync_runs d using ranked k
   where d.id = k.id and (k.ok is true or k.rn > 1);
  get diagnostics n = row_count;
  return n;
end;
$$;
revoke all on function public.mail_sync_prune_runs() from public, anon, authenticated;
grant execute on function public.mail_sync_prune_runs() to service_role;