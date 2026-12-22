create function public.back_office_today()
returns table(priority integer, kind text, title text, detail text, order_code text, link text)
language sql security definer set search_path=public
as $$
 select * from (
 select 1, 'system', 'Πρόβλημα: '||h.component, coalesce(h.last_error,'Χρειάζεται έλεγχος'), null::text, '/admin' from system_health h where h.ok is false
 union all
 select 2,'late_job','Εκπρόθεσμη παραγωγή',o.order_code||' · '||coalesce(o.customer_name,''),o.order_code,'/admin/scheduler' from production_jobs j join orders o on o.id=j.order_id where j.state not in ('done','cancelled') and j.planned_finish<now()
 union all
 select 3,'new_request','Νέο αίτημα',o.customer_name||' · '||coalesce(o.service,''),o.order_code,null from orders o where o.status='quote_received'
 union all
 select 3,'mail_request','Αίτημα από email',coalesce(r.customer_name,r.customer_email,'')||' · '||coalesce(r.subject,''),r.order_code,null from mail_sync_requests r where r.order_id is null and r.removed_at is null and coalesce(r.status,'New') not in ('Delivered','Lost / Cancelled')
 union all
 select 4,'missing','Λείπουν στοιχεία',o.customer_name||' · '||coalesce(o.service,''),o.order_code,null from orders o where o.status in ('quote_received','engineering_review') and (o.service is null or o.material is null or o.dimensions is null or o.quantity is null or exists(select 1 from request_intake i where i.order_id=o.id and jsonb_array_length(i.ai_missing)>0))
 union all
 select 5,'approve','Προσφορά για έλεγχο & έγκριση',d.number||case when d.price_missing then ' · χρειάζεται τιμή' else '' end,d.order_code,'/admin/documents' from admin_documents d where d.status='draft' and d.doc_type='offer'
 union all
 select 6,'unread','Μήνυμα πελάτη χωρίς απάντηση',o.customer_name||' · '||left(m.body,100),o.order_code,null from order_messages m join orders o on o.id=m.order_id where m.from_role='customer' and not exists(select 1 from order_messages a where a.order_id=m.order_id and a.from_role='admin' and a.created_at>m.created_at) and o.status not in ('cancelled','rejected')
 union all
 select 7,'no_reply','Προσφορά χωρίς απάντηση',d.number,o.order_code,'/admin/documents' from admin_documents d join orders o on o.id=d.order_id where d.doc_type='offer' and d.status='sent' and o.status in ('quote_sent','awaiting_approval') and not exists(select 1 from order_messages m where m.order_id=o.id and m.from_role='customer' and m.created_at>d.sent_at) and not exists(select 1 from quote_decisions q where q.order_id=o.id and q.created_at>=d.sent_at) and not exists(select 1 from mail_sync_requests r where (r.order_id=o.id or r.order_code=o.order_code) and r.last_customer_at>d.sent_at)
 union all
 select 8,'due_job','Παραγωγή για σήμερα',o.order_code,o.order_code,'/admin/scheduler' from production_jobs j join orders o on o.id=j.order_id where j.state not in ('done','cancelled') and j.planned_finish>=now() and j.planned_finish<date_trunc('day',now())+interval '1 day'
 union all
 select 9,'ship','Έτοιμο για συσκευασία & αποστολή',o.customer_name,o.order_code,null from orders o where o.status in ('ready_for_shipping','packaging')
 ) x order by 1,5 nulls first limit 30
$$;
revoke all on function public.back_office_today() from public,anon,authenticated;
grant execute on function public.back_office_today() to service_role;

create function public.automation_candidates(_automation text)
returns table(data jsonb) language sql security definer set search_path=public
as $$
 with settings as (select * from automations where key=_automation and enabled and enabled_at is not null),
 candidates as (
 select o.id order_id, o.created_at event_at, 'draft' event_key, to_jsonb(o) data from orders o,settings s where _automation='draft_offer' and o.created_at>=s.enabled_at and o.status in ('quote_received','engineering_review')
 union all
 select o.id,d.sent_at,d.id::text,to_jsonb(d) from admin_documents d join orders o on o.id=d.order_id cross join settings s where _automation in ('offer_reminder','offer_final_reminder') and d.doc_type='offer' and d.status='sent' and d.sent_at>=s.enabled_at and d.sent_at<=now()-make_interval(days=>coalesce(s.delay_days,3)) and o.status in ('quote_received','engineering_review','quote_sent','awaiting_approval') and not exists(select 1 from order_messages m where m.order_id=o.id and m.from_role='customer' and m.created_at>d.sent_at) and not exists(select 1 from quote_decisions q where q.order_id=o.id and q.created_at>=d.sent_at) and not exists(select 1 from mail_sync_requests r where (r.order_id=o.id or r.order_code=o.order_code) and r.last_customer_at>d.sent_at)
 union all
 select q.order_id,q.created_at,q.id::text,to_jsonb(q) from quote_decisions q join orders o on o.id=q.order_id cross join settings s where _automation='acceptance_production' and q.new_status='accepted' and q.created_at>=s.enabled_at and o.status not in ('cancelled','rejected')
 union all
 select j.order_id,j.updated_at,j.id::text,to_jsonb(j) from production_jobs j join orders o on o.id=j.order_id cross join settings s where _automation='shipping_prompt' and j.state='done' and j.updated_at>=s.enabled_at and o.status not in ('shipped','delivered','cancelled','rejected')
 union all
 select e.order_id,e.created_at,'once',to_jsonb(e) from order_events e join orders o on o.id=e.order_id cross join settings s where _automation='review_request' and e.event_type='status_changed' and e.payload->>'to'='delivered' and e.created_at>=s.enabled_at and e.created_at<=now()-make_interval(days=>coalesce(s.delay_days,5)) and o.status='delivered' and not exists(select 1 from reviews v where v.order_id=o.id)
 )
 select c.data from candidates c where not exists(select 1 from automation_log l where l.idempotency_key=_automation||':'||c.order_id||':'||c.event_key and (l.status in ('done','running','skipped') or l.attempts>=3 or l.updated_at>now()-interval '5 minutes')) order by event_at,order_id limit 30
$$;
revoke all on function public.automation_candidates(text) from public,anon,authenticated;
grant execute on function public.automation_candidates(text) to service_role;

create function public.update_system_health(_component text,_ok boolean,_error text default null)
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
  update system_health set ok=false,consecutive_failures=n,last_failure_at=now(),last_error=left(_error,300),next_attempt_at=now()+make_interval(secs=>wait_ms/1000),alert_open=alert_open or a='failure',last_alert_at=case when a='failure' then now() else last_alert_at end,updated_at=now() where component=_component;
 end if;
 return jsonb_build_object('alert',a);
end $$;
revoke all on function public.update_system_health(text,boolean,text) from public,anon,authenticated;
grant execute on function public.update_system_health(text,boolean,text) to service_role;

create function public.order_from_email_request(_request_id uuid)
returns text language plpgsql security definer set search_path=public
as $$
declare r public.mail_sync_requests; oid uuid; code text;
begin
 select * into r from mail_sync_requests where id=_request_id for update;
 if not found or r.removed_at is not null then raise exception 'request unavailable'; end if;
 if r.order_id is not null then select order_code into code from orders where id=r.order_id; return code; end if;
 if r.customer_email is null then raise exception 'customer email missing'; end if;
 select id into oid from orders where order_code=r.order_code;
 if oid is null then
  insert into orders(order_code,customer_name,customer_email,source,message,created_at,metadata)
  values(r.order_code,coalesce(r.customer_name,r.customer_email),r.customer_email,'admin',r.subject,coalesce(r.received_at,r.created_at),jsonb_build_object('email_request_id',r.id)) returning id into oid;
 end if;
 update mail_sync_requests set order_id=oid where id=r.id;
 return r.order_code;
end $$;
revoke all on function public.order_from_email_request(uuid) from public,anon,authenticated;
grant execute on function public.order_from_email_request(uuid) to service_role;