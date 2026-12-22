create or replace function public.rate_limit_hit(_bucket text, _key_hash text, _window_seconds integer, _max integer, _increment boolean default true)
returns table(allowed boolean,current_hits integer,retry_after integer)
language plpgsql security definer set search_path=public
as $$
declare n integer; oldest timestamptz; wait integer;
begin
 if _window_seconds<1 or _max<1 then raise exception 'invalid rate limit'; end if;
 perform pg_advisory_xact_lock(hashtext(_bucket),hashtext(_key_hash));
 if _increment then
  insert into rate_limits as r(bucket,key_hash,window_start,hits) values(_bucket,_key_hash,clock_timestamp(),1)
  on conflict(bucket,key_hash,window_start) do update set hits=r.hits+1;
 end if;
 select coalesce(sum(r.hits),0)::integer,min(r.window_start) into n,oldest from rate_limits r
 where r.bucket=_bucket and r.key_hash=_key_hash and r.window_start>now()-make_interval(secs=>_window_seconds);
 wait:=greatest(1,ceil(extract(epoch from(oldest+make_interval(secs=>_window_seconds)-now())))::integer);
 if _increment then return query select n<=_max,n,case when n<=_max then 0 else wait end;
 else return query select n<_max,n,case when n<_max then 0 else wait end; end if;
 if random()<0.02 then delete from rate_limits where window_start<now()-interval '2 days'; end if;
end $$;

create or replace function public.update_system_health(_component text,_ok boolean,_error text default null)
returns jsonb language plpgsql security definer set search_path=public
as $$
declare p public.system_health; n integer; a text; wait_ms integer;
begin
 select * into p from system_health where component=_component for update;
 if not found then return null; end if;
 if _ok then
  a:=case when p.alert_open then 'recovery' end;
  update system_health set ok=true,consecutive_failures=0,last_success_at=now(),next_attempt_at=null,alert_open=false,updated_at=now() where component=_component;
 else
  n:=p.consecutive_failures+1;
  a:=case when n>=3 and (p.last_alert_at is null or p.last_alert_at<=now()-interval '1 day') then 'failure' end;
  wait_ms:=least(21600000,300000*power(2,least(20,greatest(0,n-1)))::bigint)::integer;
  update system_health set ok=false,consecutive_failures=n,last_failure_at=now(),last_error=left(_error,300),next_attempt_at=now()+make_interval(secs=>wait_ms/1000),alert_open=alert_open or coalesce(a='failure',false),last_alert_at=case when a='failure' then now() else last_alert_at end,updated_at=now() where component=_component;
 end if;
 return jsonb_build_object('alert',a);
end $$;