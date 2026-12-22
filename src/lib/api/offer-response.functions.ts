import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
const tokenSchema = z.string().regex(/^[a-f0-9]{64}$/);
/** Read-only preview. Email scanners cannot cause an acceptance. Never returns customer personal/internal data. */
export const offerResponsePreview = createServerFn({ method: "POST" })
 .inputValidator((d: unknown) => z.object({ token: tokenSchema }).parse(d))
 .handler(async ({ data }) => {
  const { enforceRateLimit } = await import("@/lib/rate-limit.server"); await enforceRateLimit("offer_link");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server"); const db = supabaseAdmin as any;
  const { tokenHash } = await import("@/lib/automation/links.server");
  const { responseLinkUsable } = await import("@/lib/automation/rules");
  const r = await db.from("offer_response_links").select("document_id,purpose,expires_at,used_at").eq("token_hash", await tokenHash(data.token)).maybeSingle();
  if (!r.data || !responseLinkUsable(r.data, Date.now())) return { ok: false as const, number: null, total: null };
  const d = await db.from("admin_documents").select("number,fields,status,approved_at,pdf_sha256,approved_pdf_sha256,price_missing").eq("id", r.data.document_id).maybeSingle();
  if (!d.data || d.data.status !== "sent" || !d.data.approved_at || d.data.price_missing || d.data.pdf_sha256 !== d.data.approved_pdf_sha256) return { ok: false as const, number: null, total: null };
  const { offerTotals } = await import("@/lib/admin-docs");
  return { ok: true as const, number: d.data.number as string, total: offerTotals(d.data.fields).final_total };
 });
/** Confirmed POST is the only mutation; DB locks the link, offer and order in one transaction. */
export const offerResponseConfirm = createServerFn({ method: "POST" })
 .inputValidator((d: unknown) => z.object({ token: tokenSchema, decision: z.enum(["accepted","declined"]), confirmed: z.literal(true), note: z.string().max(2000).optional() }).parse(d))
 .handler(async ({ data }) => {
  const { enforceRateLimit } = await import("@/lib/rate-limit.server"); await enforceRateLimit("offer_link");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server"); const db = supabaseAdmin as any;
  const { tokenHash } = await import("@/lib/automation/links.server");
  const r = await db.rpc("respond_to_offer", { _token_hash: await tokenHash(data.token), _decision: data.decision, _note: data.note ?? null });
  if (r.error) throw new Error("Δεν καταγράφηκε η απάντηση. Δοκιμάστε ξανά. / Could not save your response. Please try again.");
  return r.data as { ok: boolean; reason?: string; decision?: string; order_code?: string };
 });
