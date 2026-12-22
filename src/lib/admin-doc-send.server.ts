/* eslint-disable @typescript-eslint/no-explicit-any -- service-role follows the existing admin-client pattern */
// Sending the original approved template is shared by the separate Send action and Approval & Send.
import { requireAdmin } from "@/lib/admin/guard.server";
const BUCKET = "admin-documents";
export async function sendApprovedDocument(data: { id: string; recipient: string; pdf_sha256: string }) {
    await requireAdmin();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as any;
    const { data: row } = await db.from("admin_documents").select("*").eq("id", data.id).single();
    if (!row) throw new Error("Document not found");
    if (row.status === "sent") return { ok: true, already: true };
    const { approvedForSend } = await import("@/lib/automation/rules");
    if (!approvedForSend(row, data.pdf_sha256))
      throw new Error("This exact PDF is not approved. Approve it first.");
    // Atomic claim — a second click finds status "sending" and stops here.
    const { data: claimed } = await db.from("admin_documents").update({
      status: "sending", recipient: data.recipient, send_attempts: (row.send_attempts ?? 0) + 1, email_error: null,
    }).eq("id", row.id).in("status", ["approved", "failed"]).eq("pdf_sha256", data.pdf_sha256).select("id").maybeSingle();
    if (!claimed) throw new Error("Already being sent or already sent.");

    const fail = async (msg: string) => {
      await db.from("admin_documents").update({ status: "failed", email_error: msg }).eq("id", row.id);
      return { ok: false, error: msg };
    };
    const { data: file, error: dErr } = await db.storage.from(BUCKET).download(row.pdf_path);
    if (dErr || !file) return fail("Could not read the approved PDF.");
    const bytes = new Uint8Array(await file.arrayBuffer());
    const { sha256Hex, toBase64 } = await import("@/lib/admin-docs.server");
    if ((await sha256Hex(bytes)) !== row.approved_pdf_sha256) return fail("Stored PDF does not match the approved PDF.");

    const isOffer = row.doc_type === "offer";
    const title = isOffer ? "ΠΡΟΣΦΟΡΑ" : "ΔΕΛΤΙΟ ΠΑΡΑΓΓΕΛΙΑΣ";
    const subject = `${title} ${row.number} — TOREO`;
    const { sendBrandedEmail } = await import("@/lib/email/template.server");
    const { createOfferLink } = await import("@/lib/automation/links.server");
    let responseUrl: string | null = null;
    try { responseUrl = isOffer ? await createOfferLink(db,row) : null; }
    catch (e) { return fail(e instanceof Error ? e.message : "Δεν δημιουργήθηκε ο ασφαλής σύνδεσμος."); }
    const res = await sendBrandedEmail({
      idempotencyKey: `toreo-doc-${row.id}-${data.pdf_sha256}`,

      to: data.recipient,
      subject,
      params: {
        kicker: isOffer ? "QUOTATION" : "ORDER FORM",
        headline: title,
        orderCode: row.order_code,
        intro: `Αγαπητέ/ή ${row.customer_name ?? "πελάτη"}, σας επισυνάπτουμε ${isOffer ? "την προσφορά" : "το δελτίο παραγγελίας"} ${row.number}.`,
        outro: "Για οποιαδήποτε απορία είμαστε στη διάθεσή σας.",
        ...(responseUrl ? { cta: { label: "Δείτε & απαντήστε στην προσφορά", url: responseUrl } } : {}),
      },
      attachments: [{ filename: `${isOffer ? "TOREO_PROSFORA" : "TOREO_DELTIO_PARAGGELIAS"}_${row.number}.pdf`, content: toBase64(bytes) }],
      context: { orderId: row.order_id, orderCode: row.order_code, emailType: isOffer ? "quote_sent" : "custom_message" },
    });
    if (!res.ok) return fail(res.error ?? "Email failed");
    const finalized = await db.from("admin_documents").update({
      status: "sent", sent_at: new Date().toISOString(), email_subject: subject, email_message_id: res.messageId ?? null,
    }).eq("id", row.id);
    if (finalized.error) return fail("Η αποστολή έγινε αλλά δεν καταγράφηκε. Μπορείτε να δοκιμάσετε ξανά χωρίς δεύτερη αποστολή.");
    if (isOffer) {
      // Keep the existing status lifecycle, but avoid a second quote email: the PDF email is it.
      await db.from("orders").update({ status: "quote_sent" }).eq("id", row.order_id).in("status", ["quote_received", "engineering_review", "awaiting_approval"]);
    }
    return { ok: true };
}
