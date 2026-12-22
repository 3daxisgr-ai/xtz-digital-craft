/* eslint-disable @typescript-eslint/no-explicit-any -- service-role rows match the existing mail-sync pattern */
// Primary mailbox intake: EXAMINE + BODY.PEEK only. No customer email, no Notion calls.
// Reuses planCanonical, classifyIncoming and the atomic canonical request claim, so matching,
// duplicate review and permanent Order IDs are the same rules as the existing sync.
import { ImapSession, PAPAKI } from "./imap.server";
import { imapDate } from "./imap-parse";
import { toMsg, siteSender, claimLock, releaseLock, type Msg } from "./sync.server";
import { claimCanonical } from "./canonical.server";
import { planCanonical, type CMsg, type CRequest, type CSubmission } from "./canonical";
import { classifyIncoming } from "./mime";
import { ORDER_STATUS_TO_NOTION } from "./history";
import { fingerprint } from "./history";
import { storedCheckpoint } from "./site-plan";
import { checkOrder, classifyContact } from "./classify";

const MAX_BATCH = 50;
const CATCHUP_FROM = "2026-10-29";
const BUDGET_MS = 22_000;
const check = (r: { error?: any }) => { if (r.error) throw new Error(r.error.message ?? String(r.error)); };

async function db() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin as any;
}

/** Paginated metadata only; never assume a whole-table response is complete. */
async function rows(client: any, table: string, columns: string, order = "id") {
  const out: any[] = [];
  let from = 0;
  for (;;) {
    const r = await client.from(table).select(columns).order(order).range(from, from + 499);
    check(r);
    if (!r.data?.length) break;
    out.push(...r.data);
    from += r.data.length;
  }
  return out;
}

export interface SiteIntakeResult {
  ok: boolean;
  busy: boolean;
  runId: string | null;
  counts: Record<string, number>;
  error: string | null;
  pending: number;
}

/** One bounded batch; persisted checkpoints make later runs continue exactly where this stopped. */
export async function runSiteIntake(opts: { trigger: "admin" | "cron"; recordHealth?: boolean } = { trigger: "cron" }): Promise<SiteIntakeResult> {
  const client = await db();
  const result: SiteIntakeResult = { ok: false, busy: false, runId: null, counts: {}, error: null, pending: 0 };
  const count = (k: string, n = 1) => { result.counts[k] = (result.counts[k] ?? 0) + n; };
  const s = await client.from("mail_sync_settings").select("*").eq("id", 1).single(); check(s);
  const settings = s.data;
  const password = process.env["PAPAKI_EMAIL_PASSWORD"];
  if (!password) return { ...result, error: "Ο κωδικός του mailbox δεν είναι ρυθμισμένος." };
  if (!(await claimLock(client, opts.trigger, settings))) return { ...result, busy: true };
  let session: ImapSession | null = null;
  const started = Date.now();
  try {
    const rr = await client.from("mail_sync_runs").insert({ mode: "site_intake", trigger: opts.trigger }).select("id").single(); check(rr);
    result.runId = rr.data.id;
    session = await ImapSession.open(PAPAKI.host, PAPAKI.port);
    await session.login(PAPAKI.user, password);
    const folders = await session.list();
    const sent = folders.find((f) => f.flags.some((x) => x.toLowerCase() === "\\sent")) ?? folders.find((f) => /sent/i.test(f.name));
    const fetched: { msg: Msg; kind: "inbox" | "sent" }[] = [];
    const checkpointPlans: { folder: string; uidvalidity: number | null; before: number; uids: number[] }[] = [];
    for (const [kind, folder] of [["inbox", "INBOX"], ["sent", sent?.name ?? null]] as const) {
      if (!folder) continue;
      const ex = await session.examine(folder);
      const st = await client.from("mail_sync_state").select("*").eq("folder", folder).maybeSingle(); check(st);
      const sameEpoch = st.data && st.data.uidvalidity === ex.uidvalidity;
      // Existing checkpoint preserved; a new/changed mailbox scans from the outage's date.
      const before = sameEpoch ? Number(st.data.last_uid) : 0;
      const allUids = await session.uidSearch(`SINCE ${imapDate(new Date(CATCHUP_FROM))}`);
      const pending = allUids.filter((uid) => uid > before).sort((a, b) => a - b);
      const uids = pending.slice(0, MAX_BATCH);
      result.pending += Math.max(0, pending.length - uids.length);
      const records = uids.length ? await session.uidFetch(uids) : [];
      for (const rec of records) fetched.push({ msg: toMsg(rec, folder, ex.uidvalidity), kind });
      checkpointPlans.push({ folder, uidvalidity: ex.uidvalidity, before, uids });
    }
    await session.logout(); await session.close(); session = null;

    // Store messages FIRST, before matching or any optional mirror. Repeat fetches are harmless.
    const stored = new Map<string, Set<number>>();
    for (const { msg, kind } of fetched) {
      if (Date.now() - started > BUDGET_MS - 3000) { result.pending++; continue; }
      const cls = kind === "sent" ? "outgoing" : classifyIncoming({ headers: msg.headers, from: msg.from, ownAddress: PAPAKI.user, siteSender: siteSender(), internal: settings.internal_senders ?? [], ignore: settings.ignore_senders ?? [] });
      const r = await client.from("mail_sync_messages").upsert({
        message_id: msg.messageId, folder: msg.folder, uid: msg.uid,
        direction: kind === "sent" ? "outgoing" : "incoming", in_reply_to: msg.inReplyTo,
        refs: msg.refs, thread_root: msg.root, from_email: msg.from?.email ?? null,
        from_name: msg.from?.name ?? null, to_emails: msg.to.map((x) => x.email),
        subject: msg.subject.slice(0, 500), sent_at: msg.date, snippet: msg.snippet,
        attachment_names: msg.attachments, classification: cls, status: "stored",
        match_headers: { reply_to: msg.replyTo, order_id: msg.hdrOrderId, submission_id: msg.hdrSubmissionId },
      }, { onConflict: "message_id", ignoreDuplicates: true }); check(r);
      if (!stored.has(msg.folder)) stored.set(msg.folder, new Set());
      stored.get(msg.folder)!.add(msg.uid); count("stored");
    }
    // Re-plan after every batch from the local ledger, including messages imported on earlier runs.
    await planStoredRequests(client, settings, count);
    // Advance only after storing AND successful matching; a failed DB operation retries the batch.
    for (const p of checkpointPlans) {
      const after = storedCheckpoint(p.before, p.uids, stored.get(p.folder) ?? new Set());
      const r = await client.from("mail_sync_state").upsert({ folder: p.folder, uidvalidity: p.uidvalidity, last_uid: after, updated_at: new Date().toISOString() }); check(r);
    }
    result.ok = true;
  } catch (e) {
    result.error = (e instanceof Error ? e.message : String(e)).slice(0, 400);
  } finally {
    if (session) await session.close().catch(() => {});
    if (result.runId) await client.from("mail_sync_runs").update({ ok: result.ok, finished_at: new Date().toISOString(), counts: result.counts, error: result.error, report: { pending: result.pending, destination: "site" } }).eq("id", result.runId);
    await releaseLock(client);
    if (opts.recordHealth !== false) {
      const { recordHealth } = await import("@/lib/health.server");
      await recordHealth("mailbox", result.ok, result.error);
    }
  }
  return result;
}

async function planStoredRequests(client: any, settings: any, count: (k: string, n?: number) => void) {
  const [ledger, canon, keyRows, orderRows, subRows, intakeRows] = await Promise.all([
    rows(client, "mail_sync_messages", "message_id,folder,direction,from_email,from_name,to_emails,subject,sent_at,snippet,attachment_names,refs,in_reply_to,classification,request_id,status,notion_order_page_id,match_headers"),
    rows(client, "mail_sync_requests", "id,order_code,notion_page_id,removed_at,source,customer_email,customer_name,subject,status,reply_state,received_at,last_activity_at,last_customer_at,last_reply_at,order_id,created_at"),
    rows(client, "mail_sync_request_keys", "key,request_id", "key"),
    rows(client, "orders", "id,order_code,customer_email,customer_name,status,created_at"),
    rows(client, "submissions", "id,email,name,surname,phone,service,message,created_at"),
    rows(client, "request_intake", "id,submission_id,order_id"),
  ]);
  const canonById = new Map<string, any>(canon.map((r) => [r.id, r]));
  const canonByPage = new Map<string, any>(canon.filter((r) => r.notion_page_id).map((r) => [r.notion_page_id, r]));
  const keys = new Map<string, string>(); const removedKeys = new Set<string>();
  for (const k of keyRows) {
    const r = canonById.get(k.request_id);
    if (r?.removed_at) removedKeys.add(k.key);
    else if (r) keys.set(k.key, r.id);
  }
  // Carry pre-outage Notion matching into the local ledger without contacting Notion.
  for (const m of ledger) {
    const r = m.request_id ? canonById.get(m.request_id) : canonByPage.get(m.notion_order_page_id);
    if (r && !r.removed_at) keys.set(`msg:${m.message_id}`, r.id);
  }
  for (const r of canon) if (!r.removed_at) keys.set(`order:${r.order_code}`, r.id);
  const byOrderId = new Map<string, any>(orderRows.map((o) => [o.id, o]));
  const byOrderCode = new Map<string, any>(orderRows.filter((o) => o.order_code).map((o) => [o.order_code,o]));
  for (const r of canon) {
    const order=byOrderCode.get(r.order_code);
    if (order && !r.removed_at && !r.order_id) {
      const link=await client.from("mail_sync_requests").update({order_id:order.id}).eq("id",r.id).is("order_id",null);check(link);
      r.order_id=order.id;
    }
    if(order && !r.status) r.status=ORDER_STATUS_TO_NOTION[order.status]??null;
  }
  const bySub = new Map<string, any>();
  for (const r of intakeRows) if (r.submission_id && r.order_id) bySub.set(r.submission_id, byOrderId.get(r.order_id));
  const submissions: CSubmission[] = subRows.map((s) => {
    const o = bySub.get(s.id);
    return { id: s.id, email: s.email, name: `${s.name}${s.surname ? ` ${s.surname}` : ""}`, phone: s.phone, service: s.service, createdAt: s.created_at,
      orderCode: o?.order_code ?? null, orderStatus: o?.status ?? null, orderId: o?.id ?? null, contentKey: fingerprint([s.service ?? "", (s.message ?? "").trim()]) };
  });
  const requests: CRequest[] = canon.filter((r) => !r.removed_at).map((r) => ({ id: r.id, orderCode: r.order_code, customerEmail: r.customer_email, subject: r.subject ?? "", status: r.status, receivedAt: r.received_at ?? r.created_at, lastActivity: r.last_activity_at ?? r.created_at }));
  const messages: CMsg[] = ledger.filter((m) => m.direction !== "website").map((m) => ({ messageId: m.message_id, folder: m.direction === "outgoing" ? "sent" : "inbox", inReplyTo: m.in_reply_to, refs: m.refs ?? [], fromEmail: m.from_email, fromName: m.from_name, toEmails: m.to_emails ?? [], replyTo: m.match_headers?.reply_to ?? null, hdrOrderId: m.match_headers?.order_id ?? null, hdrSubmissionId: m.match_headers?.submission_id ?? null, subject: m.subject ?? "", date: m.sent_at ?? new Date().toISOString(), cls: m.direction === "outgoing" ? "outgoing" : m.classification ?? "uncertain" }));
  const plan = planCanonical({ submissions, messages, requests, keys, removedKeys, priorReview: new Set(ledger.filter((m) => m.status === "manual_review").map((m) => m.message_id)), own: PAPAKI.user, internal: settings.internal_senders ?? [], now: Date.now(), staleDays: settings.history_stale_days, statusMap: ORDER_STATUS_TO_NOTION });
  const actual = new Map<string, string>();
  for (const r of plan.requests) {
    const claimed = await claimCanonical(client, { keys: r.keys, source: r.source, email: r.customerEmail, subject: r.subject, orderCode: r.orderCode, orderId: r.orderId });
    if (claimed.conflict || !claimed.request_id) { count("review"); continue; }
    const prev = canonById.get(claimed.request_id);
    if (prev?.removed_at) continue;
    const attached=plan.attachments.filter((a)=>a.requestId===r.id);
    const inbound=attached.filter((a)=>a.role==="customer").map((a)=>ledger.find((m)=>m.message_id===a.key)).filter(Boolean);
    const evidence=checkOrder({status:r.status??prev?.status??null,source:r.source,subject:r.subject,customerEmail:r.customerEmail,customerName:r.customerName,linkedCustomers:[],submissionEmails:r.submissionIds.map((id)=>submissions.find((s)=>s.id===id)?.email??"").filter(Boolean),incomingSenders:inbound.map((m)=>m.from_email).filter(Boolean),firstMessageClass:inbound[0]?.classification??null});
    const classification=classifyContact({email:r.customerEmail??"",orders:[{status:r.status??prev?.status??null,check:evidence.value}],inbound:inbound.map((m)=>({cls:m.classification??"uncertain",subject:m.subject??""})),outbound:attached.filter((a)=>a.role==="reply"||a.role==="forward").map((a)=>a.role as "reply"|"forward"),website:r.source==="Website",ignore:settings.ignore_senders??[]});
    const upd = await client.from("mail_sync_requests").update({
      order_check:evidence.value,classification:classification.value,classification_reason:`${evidence.reason} · ${classification.reason}`.slice(0,1000),
      customer_name: r.customerName ?? prev?.customer_name ?? null,
      status: r.status ?? prev?.status ?? "New", reply_state: r.replyState ?? prev?.reply_state ?? "Needs Reply",
      received_at: r.receivedAt, last_activity_at: r.lastActivity,
      last_customer_at: r.lastCustomerAt ?? prev?.last_customer_at ?? null, last_reply_at: r.lastReplyAt ?? prev?.last_reply_at ?? null,
      order_id: r.orderId ?? prev?.order_id ?? (claimed.order_code ? byOrderCode.get(claimed.order_code)?.id : null) ?? null, updated_at: new Date().toISOString(),
    }).eq("id", claimed.request_id); check(upd);
    actual.set(r.id, claimed.request_id); if (claimed.created) count("requests_created");
  }
  for (const a of plan.attachments) {
    const id = actual.get(a.requestId); if (!id) continue;
    const upd = await client.from("mail_sync_messages").update({ request_id: id, action: a.role, match_reason: a.via, status: "stored", error: null }).eq("message_id", a.key); check(upd);
  }
  for (const r of plan.review) {
    const upd = await client.from("mail_sync_messages").update({ status: "manual_review", match_reason: r.reason }).eq("message_id", r.key); check(upd); count("review");
  }
  for (const r of plan.skipped) {
    const upd = await client.from("mail_sync_messages").update({ status: "skipped", match_reason: r.reason }).eq("message_id", r.key); check(upd);
  }
}

/** Site first; the existing full Notion mirror is retried independently, with bounded backoff. */
export async function runIntakeAndMirror(opts: { trigger: "admin" | "cron"; mirror?: boolean }): Promise<SiteIntakeResult> {
  const r = await runSiteIntake({ trigger: opts.trigger });
  if (!r.ok || r.busy || opts.mirror === false) return r;
  const client = await db();
  const s = await client.from("mail_sync_settings").select("live_writes").eq("id", 1).single();
  const { componentDue, recordHealth } = await import("@/lib/health.server");
  if (s.data?.live_writes && await componentDue("notion")) {
    try {
      const { reconcile } = await import("./canonical.server");
      // Site intake just released its lock; the mirror is a separate admin-triggered pass.
      const m = await reconcile({ apply: true, trigger: "admin" });
      if (!m.busy) await recordHealth("notion", m.ok, m.error);
    } catch (e) {
      await recordHealth("notion", false, (e instanceof Error ? e.message : String(e)).slice(0, 300));
    }
  }
  return r; // Notion can never change the success/failure of intake
}
