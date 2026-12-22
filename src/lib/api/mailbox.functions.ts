// Admin-only, read-only mailbox access for info@toreo.gr (foundation for the AI email assistant).
// Cookie-session authed like the rest of the admin panel. Nothing here sends mail, changes
// mailbox flags/messages, writes to Notion or stores message content.
import { createServerFn } from "@tanstack/react-start";
import { requireAdmin } from "@/lib/admin/guard.server";
import { z } from "zod";


type Fail = { ok: false; kind: string; error: string };
async function guarded<T>(fn: () => Promise<T>): Promise<{ ok: true; data: T } | Fail> {
  try {
    return { ok: true, data: await fn() };
  } catch (e) {
    const kind = (e as { kind?: string })?.kind ?? "protocol";
    return { ok: false, kind, error: e instanceof Error ? e.message.slice(0, 300) : String(e) };
  }
}

const folder = z.string().trim().min(1).max(200);

export const mailboxStatus = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdmin();
  const { PAPAKI } = await import("@/lib/mail-sync/imap.server");
  const { SMTP } = await import("@/lib/mailbox/mailbox.server");
  return {
    account: PAPAKI.user,
    imap: `${PAPAKI.host}:${PAPAKI.port}`,
    smtp: `${SMTP.host}:${SMTP.port}`,
    secretConfigured: !!process.env.PAPAKI_EMAIL_PASSWORD,
  };
});

export const mailboxTest = createServerFn({ method: "POST" }).handler(async () => {
  await requireAdmin();
  const { testConnection } = await import("@/lib/mailbox/mailbox.server");
  return guarded(testConnection);
});

export const mailboxList = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z
      .object({
        folder,
        limit: z.number().int().min(1).max(50).default(25),
        beforeUid: z.number().int().positive().optional(),
      })
      .strict()
      .parse(d),
  )
  .handler(async ({ data }) => {
    await requireAdmin();
    const { listMessages } = await import("@/lib/mailbox/mailbox.server");
    return guarded(() => listMessages(data));
  });

export const mailboxMessage = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({ folder, uid: z.number().int().positive() }).strict().parse(d),
  )
  .handler(async ({ data }) => {
    await requireAdmin();
    const { getMessage } = await import("@/lib/mailbox/mailbox.server");
    return guarded(() => getMessage(data));
  });

export const mailboxSmtpCheck = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ verifyLogin: z.boolean() }).strict().parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    const { assessSmtp } = await import("@/lib/mailbox/mailbox.server");
    return guarded(() => assessSmtp(data));
  });
