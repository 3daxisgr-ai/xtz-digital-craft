alter table public.mail_sync_requests add column if not exists order_check text, add column if not exists classification text, add column if not exists classification_reason text;
create or replace function public.respond_to_offer(_token_hash text, _decision text, _note text default null)
returns jsonb language plpgsql security definer set search_path = public
as $$
declare l public.offer_response_links; d public.admin_documents; o public.orders; total numeric; net numeric;
begin
 if _decision not in ('accepted', 'declined') then raise exception 'invalid decision'; end if;
 select * into l from public.offer_response_links where token_hash = _token_hash for update;
 if not found or l.expires_at <= now() then return jsonb_build_object('ok',false,'reason','expired'); end if;
 if l.used_at is not null then return jsonb_build_object('ok',false,'reason','used'); end if;
 select * into d from public.admin_documents where id = l.document_id for update;
 if not found or d.doc_type <> 'offer' or d.status <> 'sent' or d.approved_at is null
   or d.approved_pdf_sha256 is null or d.pdf_sha256 is distinct from d.approved_pdf_sha256
   or d.price_missing or coalesce((d.fields->>'unit_price')::numeric,0) <= 0
 then return jsonb_build_object('ok',false,'reason','unavailable'); end if;
 select * into o from public.orders where id = l.order_id for update;
 if not found or o.status::text not in ('quote_received','engineering_review','quote_sent','awaiting_approval')
 then return jsonb_build_object('ok',false,'reason','closed'); end if;
 if exists (select 1 from public.quote_decisions where order_id=o.id and new_status in ('accepted','declined') and created_at >= d.sent_at)
 then return jsonb_build_object('ok',false,'reason','used'); end if;
 net:=round(round(greatest(0,coalesce((d.fields->>'quantity')::numeric,1))*greatest(0,(d.fields->>'unit_price')::numeric),2)*(1-least(100,greatest(0,coalesce((d.fields->>'discount_percent')::numeric,0)))/100),2);
 total:=net+round(net*greatest(0,coalesce((d.fields->>'vat_percent')::numeric,0))/100,2);
 update public.offer_response_links set used_at=now(), decision=_decision, note=left(_note,2000) where id=l.id;
 insert into public.quote_decisions(order_id,previous_status,new_status,accepted_price,currency,customer_message,email_status)
 values(o.id,o.status::text,_decision,case when _decision='accepted' then total end,o.currency,left(_note,2000),'sent');
 update public.orders set status=(case when _decision='accepted' then 'awaiting_approval' else 'rejected' end)::public.order_status where id=o.id;
 insert into public.order_events(order_id,event_type,title,actor,visibility,payload)
 values(o.id,'customer_offer_response',case when _decision='accepted' then 'Αποδοχή προσφοράς από τον πελάτη' else 'Απόρριψη προσφοράς από τον πελάτη' end,'customer','customer',jsonb_build_object('decision',_decision,'document_id',d.id));
 insert into public.admin_notifications(title,body,order_code,kind)
 values(case when _decision='accepted' then 'Ο πελάτης αποδέχτηκε την προσφορά' else 'Ο πελάτης απέρριψε την προσφορά' end,o.order_code,o.order_code,'offer_response');
 return jsonb_build_object('ok',true,'order_code',o.order_code,'decision',_decision);
end $$;