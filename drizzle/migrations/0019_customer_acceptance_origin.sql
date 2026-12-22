alter table public.quote_decisions add column if not exists decision_origin text not null default 'admin';
do $$
declare f text;
begin
 select pg_get_functiondef('public.respond_to_offer(text,text,text)'::regprocedure) into f;
 f:=replace(f,'customer_message,email_status)','customer_message,email_status,decision_origin)');
 f:=replace(f,'left(_note,2000),''sent'');','left(_note,2000),''sent'',''customer'');');
 execute f;
 select pg_get_functiondef('public.automation_candidates(text)'::regprocedure) into f;
 f:=replace(f,'_automation=''acceptance_production'' and q.new_status=''accepted''','_automation=''acceptance_production'' and q.new_status=''accepted'' and q.decision_origin=''customer''');
 execute f;
end $$;