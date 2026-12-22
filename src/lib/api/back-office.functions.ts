import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const backOfficeToday = createServerFn({method:"GET"}).handler(async()=>{
 const { requireAdmin }=await import("@/lib/admin/guard.server");await requireAdmin();
 const { supabaseAdmin }=await import("@/integrations/supabase/client.server");const db=supabaseAdmin as any;
 const { data,error }=await db.rpc("back_office_today");if(error)throw new Error(error.message);
 const { getHealthRows }=await import("@/lib/health.server");return { items:data??[],health:await getHealthRows() };
});
export const backOfficeNotifications = createServerFn({method:"GET"}).handler(async()=>{
 const { requireAdmin }=await import("@/lib/admin/guard.server");await requireAdmin();
 const { supabaseAdmin }=await import("@/integrations/supabase/client.server");const r=await supabaseAdmin.from("admin_notifications").select("id,title,body,read,order_code,link,created_at").order("created_at",{ascending:false}).limit(50);
 if(r.error)throw new Error(r.error.message);return r.data??[];
});
export const backOfficeAutomationList = createServerFn({method:"GET"}).handler(async()=>{
 const { requireAdmin }=await import("@/lib/admin/guard.server");await requireAdmin();
 const { supabaseAdmin }=await import("@/integrations/supabase/client.server");const db=supabaseAdmin as any;
 const settings=await db.from("automations").select("*").order("position");if(settings.error)throw new Error(settings.error.message);
 const log=await db.from("automation_log").select("id,automation,order_code,status,attempts,detail,error,created_at").order("created_at",{ascending:false}).limit(50);
 const state=await db.from("automation_state").select("last_run_at,last_ok,last_error").eq("id",1).single();
 return { settings:settings.data??[],log:log.data??[],state:state.data };
});
export const backOfficeAutomationSet = createServerFn({method:"POST"})
 .inputValidator((d:unknown)=>z.object({key:z.enum(["draft_offer","offer_reminder","offer_final_reminder","acceptance_production","shipping_prompt","review_request"]),enabled:z.boolean(),delay_days:z.number().int().min(1).max(90).nullable()}).parse(d))
 .handler(async({data})=>{
  const {requireAdmin}=await import("@/lib/admin/guard.server");const actor=await requireAdmin();
  const {supabaseAdmin}=await import("@/integrations/supabase/client.server");const db=supabaseAdmin as any;
  const prev=await db.from("automations").select("enabled,enabled_at").eq("key",data.key).single();if(prev.error)throw new Error(prev.error.message);
  const now=new Date().toISOString();const r=await db.from("automations").update({enabled:data.enabled,enabled_at:data.enabled?(prev.data.enabled?prev.data.enabled_at:now):null,delay_days:data.delay_days,updated_by:actor.actor,updated_at:now}).eq("key",data.key);if(r.error)throw new Error(r.error.message);
  await db.from("admin_activity_log").insert({actor:actor.actor,action:"automation_updated",target_type:"automation",target_id:data.key,details:data});return {ok:true};
 });
export const backOfficeStoredMessages = createServerFn({method:"POST"})
 .inputValidator((d:unknown)=>z.object({offset:z.number().int().min(0).default(0)}).parse(d??{}))
 .handler(async({data})=>{
  const {requireAdmin}=await import("@/lib/admin/guard.server");await requireAdmin();
  const {supabaseAdmin}=await import("@/integrations/supabase/client.server");const r=await supabaseAdmin.from("mail_sync_messages").select("id,from_email,from_name,subject,snippet,sent_at,direction,status,match_reason,request_id,mail_sync_requests(order_code,order_check,classification,classification_reason)",{count:"exact"}).order("sent_at",{ascending:false}).order("id").range(data.offset,data.offset+29);if(r.error)throw new Error(r.error.message);return {rows:r.data??[],count:r.count??0};
 });
export const backOfficeCatchUp = createServerFn({method:"POST"}).handler(async()=>{
 const {requireAdmin}=await import("@/lib/admin/guard.server");await requireAdmin();
 const {runSiteIntake}=await import("@/lib/mail-sync/site.server");return runSiteIntake({trigger:"admin",recordHealth:false});
});
export const backOfficeRetryNotion = createServerFn({method:"POST"}).handler(async()=>{
 const {requireAdmin}=await import("@/lib/admin/guard.server");await requireAdmin();
 const {clearBackoff,recordHealth}=await import("@/lib/health.server");await clearBackoff("notion");
 const {reconcile}=await import("@/lib/mail-sync/canonical.server");const r=await reconcile({apply:true,trigger:"admin"});if(!r.busy)await recordHealth("notion",r.ok,r.error);return {ok:r.ok,error:r.error};
});
export const backOfficeEmailToOrder = createServerFn({method:"POST"})
 .inputValidator((d:unknown)=>z.object({request_id:z.string().uuid()}).parse(d))
 .handler(async({data})=>{
  const {requireAdmin}=await import("@/lib/admin/guard.server");await requireAdmin();
  const {supabaseAdmin}=await import("@/integrations/supabase/client.server");const r=await (supabaseAdmin as any).rpc("order_from_email_request",{_request_id:data.request_id});
  if(r.error)throw new Error(r.error.message);return {order_code:r.data as string};
 });
