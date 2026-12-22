/* eslint-disable @typescript-eslint/no-explicit-any -- service-role client follows the existing untyped admin-client pattern */
// Owner-facing alerts through the existing channels: admin notification, Discord, email to TOREO.
// Never used for customer email.
const OWNER_EMAIL = "INFO@TOREO.GR";

export interface OwnerAlert {
  title: string;
  body: string;
  kind?: string;
  orderCode?: string | null;
  link?: string | null;
  /** Also send Discord + email (default: notification only). */
  push?: boolean;
  /** Skip the email channel (used when outgoing email itself is the broken part). */
  noEmail?: boolean;
}

export async function notifyOwner(a: OwnerAlert): Promise<void> {
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await (supabaseAdmin as any).from("admin_notifications").insert({
      title: a.title.slice(0, 200),
      body: a.body.slice(0, 1000),
      kind: a.kind ?? null,
      order_code: a.orderCode ?? null,
      link: a.link ?? null,
    });
  } catch (e) {
    console.error("[owner-alert] notification failed", e instanceof Error ? e.message : String(e));
  }
  if (!a.push) return;
  try {
    const raw = process.env["DISCORD_WEBHOOK_URL"]?.trim().replace(/^["']|["']$/g, "");
    const webhook = raw?.match(/https:\/\/discord(?:app)?\.com\/api\/webhooks\/\S+/)?.[0];
    if (webhook)
      await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: "TOREO",
          embeds: [{ title: a.title.slice(0, 250), description: a.body.slice(0, 1500), color: 0xf59e0b, timestamp: new Date().toISOString() }],
        }),
      });
  } catch (e) {
    console.error("[owner-alert] discord failed", e instanceof Error ? e.message : String(e));
  }
  if (a.noEmail) return;
  try {
    const { sendBrandedEmail } = await import("@/lib/email/template.server");
    const safe = a.body.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c] ?? c);
    await sendBrandedEmail({
      to: OWNER_EMAIL,
      subject: `${a.title} — TOREO`,
      skipHealth: true,
      context: { orderCode: a.orderCode ?? null, emailType: "admin_notification" },
      params: {
        kicker: "TOREO Admin",
        headline: a.title,
        intro: `<p style="margin:0;white-space:pre-wrap">${safe}</p>`,
        cta: { label: "Άνοιγμα διαχείρισης", url: `https://www.toreo.gr${a.link ?? "/admin"}` },
      },
    });
  } catch (e) {
    console.error("[owner-alert] email failed", e instanceof Error ? e.message : String(e));
  }
}
