/* eslint-disable @typescript-eslint/no-explicit-any -- service-role follows the existing admin-client pattern */
// One bounded runner, called by the existing scheduler. No customer-email automation is on by default.
// Every action is claimed by a unique event key, logged, locked and retried at most three times.
import { AUTOMATION_TEXT, canRetry, draftPrice, eventAfterActivation, reminderDue, requestSummary, reviewDue, isCustomerAcceptance, type AutomationSetting } from "./rules";
import { defaultOffer, documentNumber } from "@/lib/admin-docs";

async function db() { const { supabaseAdmin } = await import("@/integrations/supabase/client.server"); return supabaseAdmin as any; }
const check = (r: { error?: any }) => { if (r.error) throw new Error(r.error.message ?? String(r.error)); };
export interface RunnerResult { ok: boolean; busy: boolean; counts: Record<string,number>; error: string | null }

export async function runAutomations(): Promise<RunnerResult> {
 const client = await db(); const now = new Date();
 const r: RunnerResult = { ok: true, busy: false, counts: {}, error: null }; let failures = 0;
 const lock = await client.from("automation_state").update({ lock_until: new Date(now.getTime()+120_000).toISOString(), last_run_at: now.toISOString() }).eq("id",1).or(`lock_until.is.null,lock_until.lt.${now.toISOString()}`).select("id"); check(lock);
 if (!lock.data?.length) return { ...r, busy: true };
 const started = Date.now(); let acted = 0;
 try {
  // Expired action leases can retry with the same provider idempotency key, at most three attempts.
  check(await client.from("automation_log").update({status:"failed",error:"Η προηγούμενη εκτέλεση διακόπηκε.",updated_at:new Date(Date.now()-300001).toISOString()}).eq("status","running").lt("updated_at",new Date(Date.now()-180000).toISOString()));
  const settings = await client.from("automations").select("*").eq("enabled",true); check(settings);
  const ss = new Map<string, AutomationSetting>((settings.data??[]).map((s: AutomationSetting)=>[s.key,s]));
  const count = (k: string) => { r.counts[k] = (r.counts[k]??0)+1; };
  async function action(s: AutomationSetting, o: any, event: string, fn: (key: string)=>Promise<string>) {
   if (acted>=12 || Date.now()-started>18_000) return;
   const key = `${s.key}:${o.id}:${event}`;
   const old = await client.from("automation_log").select("id,status,attempts,updated_at").eq("idempotency_key",key).maybeSingle(); check(old);
   let id: string; let attempts = 1;
   if (old.data) {
    if (!canRetry(old.data, Date.now())) return;
    attempts = old.data.attempts+1;
    const claim = await client.from("automation_log").update({ status: "running", attempts, updated_at: new Date().toISOString(), error:null }).eq("id",old.data.id).eq("status","failed").eq("attempts",old.data.attempts).select("id").maybeSingle(); check(claim);
    if (!claim.data) return; id=claim.data.id;
   } else {
    const ins = await client.from("automation_log").insert({ idempotency_key:key, automation:s.key, order_id:o.id, order_code:o.order_code }).select("id").single();
    if (ins.error?.code==="23505") return; check(ins); id=ins.data.id;
   }
   acted++;
   try {
    const detail = await fn(key);
    check(await client.from("automation_log").update({ status:"done",detail,updated_at:new Date().toISOString() }).eq("id",id)); count(s.key);
   } catch(e) {
    failures++; const error=(e instanceof Error?e.message:String(e)).slice(0,300);
    await client.from("automation_log").update({ status:"failed",error,updated_at:new Date().toISOString() }).eq("id",id);
   }
  }
  const s = ss.get("draft_offer");
  if(s?.enabled_at) {
   // Stable ID paging: each tick resumes candidates not yet logged, rather than scanning old orders.
   const os = await candidates(client, "draft_offer");
   for(const o of os.data??[]) await action(s,o,"draft", async(key)=> {
    const existing = await client.from("admin_documents").select("id,status,automation_key,pdf_path").eq("order_id",o.id).eq("doc_type","offer").limit(1); check(existing);
    if(existing.data?.length && (existing.data[0].automation_key !== key || existing.data[0].pdf_path)) return "Υπάρχει ήδη προσφορά· δεν δημιουργήθηκε δεύτερη.";
    const analysis = await client.from("project_analyses").select("pricing_engine_version,quote_price_eur").eq("order_id",o.id).not("pricing_engine_version","is",null).order("created_at",{ascending:false}).limit(1); check(analysis);
    const summary=requestSummary(o); const unitPrice=draftPrice(analysis.data?.[0]??null,o.quantity);
    const fields={...defaultOffer(o),project_description:summary.summary.slice(0,400),unit_price:unitPrice,
     technical_notes: summary.missing.length ? `Λείπουν: ${summary.missing.join(", ")}` : "",
     client_notes: unitPrice===null ? "Χρειάζεται έλεγχος και συμπλήρωση τιμής από τον ιδιοκτήτη." : "" };
    const doc = await client.from("admin_documents").upsert({ automation_key:key,doc_type:"offer",number:documentNumber(o.order_code,0),order_id:o.id,order_code:o.order_code,customer_name:o.customer_name,customer_email:o.customer_email,recipient:o.customer_email,fields,status:"draft",price_missing:unitPrice===null },{onConflict:"automation_key",ignoreDuplicates:true}).select("id,number").maybeSingle(); check(doc);
    const row=doc.data ?? (await client.from("admin_documents").select("id,number").eq("automation_key",key).single()).data;
    const { renderDocument,sha256Hex } = await import("@/lib/admin-docs.server");
    const bytes=await renderDocument("offer",row.number,fields); const hash=await sha256Hex(bytes); const path=`${o.id}/${row.id}/${row.number}-${hash.slice(0,12)}.pdf`;
    check(await client.storage.from("admin-documents").upload(path,bytes,{contentType:"application/pdf",upsert:true}));
    check(await client.from("admin_documents").update({ pdf_path:path,pdf_sha256:hash,pdf_generated_at:new Date().toISOString() }).eq("id",row.id).eq("status","draft"));
    // Existing intake stores the summary; no AI provider call is needed for this preparation.
    check(await client.from("request_intake").update({ ai_summary:summary.summary,ai_missing:summary.missing,ai_next_action:unitPrice===null?"Συμπλήρωση τιμής & έγκριση":"Έλεγχος & έγκριση",ai_summary_edited:false }).eq("order_id",o.id).is("ai_summary",null));
    return unitPrice===null?"Πρόχειρη προσφορά· η τιμή μένει κενή για έλεγχο.":"Πρόχειρη προσφορά από υπάρχουσα υπολογισμένη τιμή· περιμένει έγκριση.";
   });
  }
  for(const name of ["offer_reminder","offer_final_reminder"] as const) {
   const s=ss.get(name); if(!s?.enabled_at) continue;
   const docs=await candidates(client,name);
   for(const d of docs.data??[]) {
    const o=await client.from("orders").select("id,order_code,status,customer_email,customer_name").eq("id",d.order_id).single(); check(o);
    const replied=await hasCustomerResponse(client,o.data,d.sent_at);
    if(!reminderDue({setting:s,sentAt:d.sent_at,documentStatus:d.status,orderStatus:o.data.status,hasReply:replied,hasDecision:false,approvedHash:d.approved_pdf_sha256,pdfHash:d.pdf_sha256,now:Date.now()})) continue;
    await action(s,o.data,d.id,async(key)=> {
     // Re-check immediately before sending: a reply can arrive while the runner is working.
     const fresh=await client.from("orders").select("status").eq("id",o.data.id).single(); check(fresh);
     if(await hasCustomerResponse(client,o.data,d.sent_at) || !["quote_sent","awaiting_approval","quote_received","engineering_review"].includes(fresh.data.status)) return "Ακυρώθηκε η υπενθύμιση: ο πελάτης απάντησε ή το αίτημα έκλεισε.";
     const { createOfferLink } = await import("./links.server"); const url=await createOfferLink(client,{id:d.id,order_id:d.order_id,pdf_sha256:d.pdf_sha256});
     const { sendBrandedEmail } = await import("@/lib/email/template.server");
     const sent=await sendBrandedEmail({to:o.data.customer_email,subject:`${name==="offer_reminder"?"Υπενθύμιση":"Τελική υπενθύμιση"} προσφοράς ${d.number} — TOREO`,idempotencyKey:key,context:{orderId:o.data.id,orderCode:o.data.order_code,emailType:"custom_message"},params:{kicker:"TOREO",headline:"Η προσφορά σας περιμένει",intro:"Σας υπενθυμίζουμε την προσφορά που σας στείλαμε. Αν χρειάζεστε κάτι, απαντήστε σε αυτό το email.",cta:{label:"Δείτε & απαντήστε στην προσφορά",url}}});
     if(!sent.ok) throw new Error(sent.error??"Η αποστολή απέτυχε."); return "Στάλθηκε μία υπενθύμιση.";
    });
   }
  }
  const accept=ss.get("acceptance_production");
  if(accept?.enabled_at) {
   const dec=await candidates(client,"acceptance_production");
   for(const d of dec.data??[]) {
    if(!isCustomerAcceptance(d)) continue;
    const o=await client.from("orders").select("id,order_code,status,material").eq("id",d.order_id).single(); check(o);
    if(["cancelled","rejected"].includes(o.data.status)) continue;
    await action(accept,o.data,d.id,async()=>{
     const jobs=await client.from("production_jobs").select("id").eq("order_id",o.data.id).limit(1); check(jobs);
     if(!jobs.data?.length) {
      const a=await client.from("project_analyses").select("id,estimated_print_hours,recommended_material").eq("order_id",o.data.id).order("created_at",{ascending:false}).limit(1);check(a);
      check(await client.from("production_jobs").insert({order_id:o.data.id,state:"queued",material_code:a.data?.[0]?.recommended_material??o.data.material,analysis_id:a.data?.[0]?.id??null,estimated_hours:a.data?.[0]?.estimated_print_hours??null}));
     }
     const {notifyOwner}=await import("@/lib/owner-alert.server"); await notifyOwner({title:`Αποδοχή προσφοράς · ${o.data.order_code}`,body:"Ο πελάτης αποδέχτηκε. Η εργασία παραγωγής είναι έτοιμη για προγραμματισμό.",kind:"production",orderCode:o.data.order_code,push:true});
     return "Ετοιμάστηκε εργασία παραγωγής και ενημερώθηκε ο ιδιοκτήτης.";
    });
   }
  }
  const ship=ss.get("shipping_prompt");
  if(ship?.enabled_at) {
   const jobs=await candidates(client,"shipping_prompt");
   for(const j of jobs.data??[]) {
    const o=await client.from("orders").select("id,order_code,status").eq("id",j.order_id).single();check(o);
    if(["shipped","delivered","cancelled","rejected"].includes(o.data.status))continue;
    await action(ship,o.data,j.id,async()=>{const {notifyOwner}=await import("@/lib/owner-alert.server");await notifyOwner({title:`Συσκευασία & αποστολή · ${o.data.order_code}`,body:"Η παραγωγή τελείωσε. Ετοιμάστε συσκευασία και καταχωρίστε μεταφορική και αριθμό αποστολής.",kind:"shipping",orderCode:o.data.order_code});return "Ζητήθηκε συσκευασία και αποστολή.";});
   }
  }
  const review=ss.get("review_request");
  if(review?.enabled_at) {
   const ev=await candidates(client,"review_request");
   for(const e of ev.data??[]) {
    const o=await client.from("orders").select("id,order_code,status,customer_email").eq("id",e.order_id).single();check(o);
    const rr=await client.from("reviews").select("id").eq("order_id",e.order_id).limit(1);check(rr);
    if(!reviewDue({setting:review,deliveredAt:e.created_at,hasReview:!!rr.data?.length,orderStatus:o.data.status,now:Date.now()}))continue;
    // Key is the order, not the delivery event: exactly once even if the status changes back and forth.
    await action(review,o.data,"once",async(key)=>{
     const {sendBrandedEmail}=await import("@/lib/email/template.server");
     const sent=await sendBrandedEmail({to:o.data.customer_email,subject:`Πώς ήταν η εμπειρία σας; · ${o.data.order_code}`,idempotencyKey:key,context:{orderId:o.data.id,orderCode:o.data.order_code,emailType:"custom_message"},params:{kicker:"TOREO",headline:"Πείτε μας τη γνώμη σας",intro:"Ευχαριστούμε για τη συνεργασία. Θα χαρούμε να αξιολογήσετε την εμπειρία σας.",cta:{label:"Αξιολόγηση παραγγελίας",url:`https://www.toreo.gr/portal/${encodeURIComponent(o.data.order_code)}`}}});
     if(!sent.ok)throw new Error(sent.error??"Αποτυχία αποστολής");return "Στάλθηκε μία πρόσκληση αξιολόγησης.";
    });
   }
  }
  if(failures) {r.ok=false;r.error=`${failures} ενέργειες απέτυχαν· δείτε το ιστορικό.`;}
 } catch(e) {r.ok=false;r.error=(e instanceof Error?e.message:String(e)).slice(0,300);}
 finally {
  await client.from("automation_state").update({lock_until:null,last_ok:r.ok,last_error:r.error}).eq("id",1);
 }
 return r;
}

/** Customer inbound email/message/decision immediately stops reminders (not the TOREO reply). */
async function hasCustomerResponse(client:any,o:any,sentAt:string) {
 const [messages,decisions,mail]=await Promise.all([
  client.from("order_messages").select("id").eq("order_id",o.id).eq("from_role","customer").gt("created_at",sentAt).limit(1),
  client.from("quote_decisions").select("id").eq("order_id",o.id).gte("created_at",sentAt).limit(1),
  client.from("mail_sync_requests").select("id").or(`order_id.eq.${o.id},order_code.eq.${o.order_code}`).gt("last_customer_at",sentAt).limit(1),
 ]);for(const x of [messages,decisions,mail])check(x);
 return !!(messages.data?.length||decisions.data?.length||mail.data?.length);
}

async function candidates(client:any,name:string) {
 const r=await client.rpc("automation_candidates",{_automation:name});check(r);
 return {data:(r.data??[]).map((x:any)=>x.data)};
}
