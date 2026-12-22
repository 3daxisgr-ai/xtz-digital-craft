import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const submissionSchema = z.object({
  source: z.enum(["inquiry", "3d-printing-quote"]),
  website: z.string().max(300).optional(),
  name: z.string().trim().min(1).max(120),
  surname: z.string().trim().max(120).optional().nullable(),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().max(60).optional().nullable(),
  company: z.string().trim().max(160).optional().nullable(),
  service: z.string().trim().max(120).optional().nullable(),
  material: z.string().trim().max(120).optional().nullable(),
  stage: z.string().trim().max(120).optional().nullable(),
  dimensions: z.string().trim().max(200).optional().nullable(),
  quantity: z.string().trim().max(60).optional().nullable(),
  weight_g: z.number().nullable().optional(),
  print_hours: z.number().nullable().optional(),
  estimated_price: z.number().nullable().optional(),
  production_mode: z.enum(["prototype", "manufacture", "durable", "decorative"]).optional().nullable(),
  timeline: z.enum(["flexible", "standard", "urgent"]).optional().nullable(),
  message: z.string().trim().max(4000).optional().nullable(),
  file_path: z
    .string()
    .max(500)
    .refine((v) => /^(inquiry|3dp)\/[A-Za-z0-9._-]+$/.test(v), "Invalid file path")
    .optional()
    .nullable(),
  file_name: z.string().max(255).optional().nullable(),
  metadata: z.record(z.string(), z.unknown()).optional().nullable(),
});

const NOTIFY_EMAIL = "INFO@TOREO.GR";

function esc(v: unknown) {
  if (v === null || v === undefined || v === "") return "—";
  return String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}

function rowsHtml(rows: [string, unknown][]) {
  return rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:8px 12px;border-bottom:1px solid #eee;color:#666;font-family:monospace;font-size:12px;text-transform:uppercase;letter-spacing:0.05em;white-space:nowrap;vertical-align:top">${esc(k)}</td><td style="padding:8px 12px;border-bottom:1px solid #eee;color:#111;font-family:Arial,sans-serif;font-size:14px">${esc(v)}</td></tr>`,
    )
    .join("");
}

export const submitForm = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => submissionSchema.parse(data))
  .handler(async ({ data }) => {
    const { enforceRateLimit } = await import("@/lib/rate-limit.server");
    await enforceRateLimit("submit_form");
    await enforceRateLimit("submit_form_email", data.email.toLowerCase());
    if (data.website?.trim()) throw new Error("Δεν ήταν δυνατή η υποβολή. / Could not submit this request.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    let customerEmailError: string | null = null;

    // 0. Duplicate screening — identity from content, never from filename.
    const { screenIntake, recordIntake } = await import("@/lib/intake/ledger.server");
    const intakeInput = {
      senderEmail: data.email,
      senderName: `${data.name}${data.surname ? " " + data.surname : ""}`.trim(),
      subject: `${data.source === "3d-printing-quote" ? "3D Printing Quote" : "Project Inquiry"}${data.service ? " – " + data.service : ""}`,
      body: data.message ?? "",
      facts: {
        service: data.service ?? "",
        material: data.material ?? "",
        quantity: data.quantity ?? "",
        dimensions: data.dimensions ?? "",
        production_mode: data.production_mode ?? "",
        source: data.source,
      },
      attachments: data.file_name ? [{ name: data.file_name, hash: data.file_path ?? null }] : null,
      channel: "web_form",
      raw: { source: data.source },
    };
    const screen = await screenIntake(intakeInput);
    if (screen.verdict.block && screen.existingOrder?.code) {
      console.log(
        `[intake] duplicate blocked ${JSON.stringify({
          email: data.email,
          orderCode: screen.existingOrder.code,
          confidence: screen.verdict.confidence,
          reasons: screen.verdict.reasons,
        })}`,
      );
      await recordIntake(intakeInput, screen, {
        orderId: screen.existingOrder.id,
        processResult: "skipped_duplicate",
      });
      return {
        ok: true,
        id: null,
        order_code: screen.existingOrder.code,
        emailSent: false,
        confirmationEmailSent: true,
        emailError: null,
        duplicate: true,
      };
    }

    // Generate a signed URL for the uploaded file if present
    let fileUrl: string | null = null;
    if (data.file_path) {
      const { data: signed } = await supabaseAdmin.storage
        .from("submission-files")
        .createSignedUrl(data.file_path, 60 * 60 * 24 * 30); // 30 days
      fileUrl = signed?.signedUrl ?? null;
    }

    // 1. Save to DB
    const { data: inserted, error: insertError } = await supabaseAdmin
      .from("submissions")
      .insert({
        source: data.source,
        name: data.name,
        surname: data.surname ?? null,
        email: data.email,
        phone: data.phone ?? null,
        company: data.company ?? null,
        service: data.service ?? null,
        material: data.material ?? null,
        stage: data.stage ?? null,
        dimensions: data.dimensions ?? null,
        quantity: data.quantity ?? null,
        weight_g: data.weight_g ?? null,
        print_hours: data.print_hours ?? null,
        estimated_price: data.estimated_price ?? null,
        message: data.message ?? null,
        file_path: data.file_path ?? null,
        file_name: data.file_name ?? null,
        file_url: fileUrl,
        metadata: (data.metadata ?? null) as never,
      })
      .select("id")
      .single();

    if (insertError) {
      console.error("submission insert error", insertError);
      throw new Error("Could not save submission");
    }

    const submissionId = inserted?.id as string | undefined;

    // 1b. Mirror into quotes (admin-facing table)
    let quoteId: string | undefined;
    try {
      const { data: qr } = await (supabaseAdmin as any)
        .from("quotes")
        .insert({
          name: `${data.name}${data.surname ? " " + data.surname : ""}`,
          email: data.email,
          phone: data.phone ?? null,
          service: data.service ?? null,
          material: data.material ?? null,
          message: data.message ?? null,
          file_url: fileUrl,
          file_path: data.file_path ?? null,
          file_name: data.file_name ?? null,
          estimated_price: data.estimated_price ?? null,
          source: data.source,
          status: "New",
          metadata: data.metadata ?? null,
        })
        .select("id")
        .single();
      quoteId = (qr as { id?: string } | null)?.id;
    } catch (e) {
      console.error("quotes insert failed", e);
    }

    // 1b2. Create order row (Customer Portal / Admin Dashboard)
    let orderCode: string | null = null;
    let createdOrderId: string | null = null;
    try {
      const fullName = `${data.name}${data.surname ? " " + data.surname : ""}`.trim();
      const { data: existingUser } = await (supabaseAdmin as any)
        .from("profiles")
        .select("user_id")
        .ilike("email", data.email)
        .maybeSingle();
      const orderSource =
        data.source === "3d-printing-quote" ? "3dp_quote" : "inquiry";
      const priorityMap: Record<string, "urgent" | "high" | "normal" | "low"> = {
        urgent: "urgent", standard: "normal", flexible: "low",
      };
      const orderPriority = data.timeline ? priorityMap[data.timeline] : "normal";
      const mergedMetadata = {
        ...(data.metadata ?? {}),
        production_mode: data.production_mode ?? null,
        timeline: data.timeline ?? null,
      };
      const { data: orderRow, error: orderErr } = await (supabaseAdmin as any)
        .from("orders")
        .insert({
          user_id: existingUser?.user_id ?? null,
          customer_name: fullName,
          customer_email: data.email,
          customer_phone: data.phone ?? null,
          company: data.company ?? null,
          source: orderSource,
          service: data.service ?? null,
          material: data.material ?? null,
          quantity: data.quantity ?? null,
          dimensions: data.dimensions ?? null,
          message: data.message ?? null,
          quote_price: data.estimated_price ?? null,
          priority: orderPriority,
          metadata: mergedMetadata as never,
        })
        .select("id, order_code")
        .single();
      if (orderErr) throw orderErr;
      orderCode = (orderRow as { order_code: string | null }).order_code;
      const orderId = (orderRow as { id: string }).id;
      createdOrderId = orderId;

      // Link material-only estimate (server copy is authoritative; never trust client DTO)
      const estId = (data.metadata as any)?.material_estimate_id;
      if (typeof estId === "string" && /^[0-9a-f-]{36}$/i.test(estId)) {
        try {
          const { linkEstimate } = await import("@/lib/material-estimate.server");
          const dto = await linkEstimate(estId, submissionId ?? null, orderId);
          await (supabaseAdmin as any).from("orders")
            .update({ metadata: { ...mergedMetadata, material_estimate_id: dto ? estId : null, material_estimate: dto } })
            .eq("id", orderId);
        } catch (e) { console.error("[material-estimate] link failed", e); }
      }

      // Internal design-input analysis (file / photo / AI concept). Never blocks the request.
      if ((data.metadata as any)?.design_input_type) {
        try {
          const { analyzeDesignInput } = await import("@/lib/design-input.server");
          await analyzeDesignInput({ orderId, submissionId: submissionId ?? null, category: (data.metadata as any)?.request_category ?? null, metadata: data.metadata as any });
        } catch (e) { console.error("[design-input] analysis failed", e); }
      }


      // attach uploaded file as customer-visible order file
      if (data.file_path && data.file_name) {
        await (supabaseAdmin as any).from("order_files").insert({
          order_id: orderId,
          file_path: data.file_path,
          file_name: data.file_name,
          file_type: data.file_name.split(".").pop() ?? null,
          uploaded_by: "customer",
          visibility: "customer",
        });
      }

      // Customer confirmation email — branded template
      try {
        if (orderCode) {
          const { sendBrandedEmail } = await import("@/lib/email/template.server");
          const trackUrl = `https://www.toreo.gr/track?code=${encodeURIComponent(orderCode)}`;
          const submittedAt = new Date().toLocaleString("en-GB", {
            timeZone: "Europe/Athens",
            dateStyle: "medium",
            timeStyle: "short",
          });
          const confirmResult = await sendBrandedEmail({
            to: data.email,
            replyTo: "INFO@TOREO.GR",
            subject: `Quote Request Received – ${orderCode}`,
            context: { orderId, orderCode, emailType: "quote_confirmation" },
            params: {
              preview: `Your TOREO order ${orderCode} has been received. We will respond within 24 hours.`,
              kicker: "Order Confirmation",
              headline: "Thank you — your quote request has been received.",
              intro: `<p style="margin:0">Hello ${esc(data.name)}, thank you for choosing TOREO. Our engineering team will review your request and contact you within one business day.</p>`,
              orderCode,
              status: "Waiting for Quote",
              sections: [
                {
                  title: "Submission",
                  rows: [
                    { label: "Submitted", value: submittedAt },
                    { label: "Source", value: data.source === "3d-printing-quote" ? "3D Printing Quote" : "Project Inquiry" },
                  ],
                },
                {
                  title: "Customer",
                  rows: [
                    { label: "Full Name", value: `${data.name}${data.surname ? " " + data.surname : ""}` },
                    { label: "Email", value: data.email },
                    { label: "Phone", value: data.phone },
                    { label: "Company", value: data.company },
                  ],
                },
                {
                  title: "Manufacturing Details",
                  rows: [
                    { label: "Technology", value: data.service },
                    { label: "Material", value: data.material },
                    { label: "Stage", value: data.stage },
                    { label: "Dimensions", value: data.dimensions },
                    { label: "Quantity", value: data.quantity },
                    { label: "Weight (g)", value: data.weight_g },
                    { label: "Print time (h)", value: data.print_hours },
                    { label: "Notes", value: data.message },
                    { label: "Uploaded file", value: data.file_name },
                  ],
                },
              ],
              outro:
                `<p style="margin:0"><strong style="color:#ffffff">What happens next?</strong><br/>Our engineering team will review your request and contact you shortly with your formal quotation. You can track progress at any time using your Order ID.</p>`,
              cta: { label: "Track your order", url: trackUrl },
              footerNote: "Please keep this Order ID. You can use it to track your request or contact our team.",
            },
          });
          if (!confirmResult.ok) {
            customerEmailError = confirmResult.error ?? "Unknown email error";
            console.error("[email:ERROR] customer-confirmation:failed", customerEmailError);
          }
        }
      } catch (e) {
        customerEmailError = e instanceof Error ? `${e.name}: ${e.message}` : String(e);
        console.error("[email:ERROR] customer-confirmation:exception", customerEmailError);
      }
    } catch (e) {
      console.error("orders insert failed", e);
    }

    // 1c. Admin dashboard notification + realtime broadcast
    try {
      const fullName = `${data.name}${data.surname ? " " + data.surname : ""}`;
      const notifTitle = `New quote request from ${fullName}`;
      const notifBody = [data.service, data.material, data.email].filter(Boolean).join(" · ");
      const { data: notif } = await (supabaseAdmin as any)
        .from("admin_notifications")
        .insert({ quote_id: quoteId ?? null, title: notifTitle, body: notifBody, order_code: orderCode })
        .select("*")
        .single();
      try {
        const channel = supabaseAdmin.channel("admin-notifications");
        await channel.send({
          type: "broadcast",
          event: "new",
          payload: { trigger: true },
        });
        await supabaseAdmin.removeChannel(channel);
      } catch (be) {
        console.error("realtime broadcast failed", be);
      }
    } catch (e) {
      console.error("admin notification insert failed", e);
    }


    // 2. Send email notification (best-effort, never block the user)
    const sourceLabel = data.source === "3d-printing-quote" ? "3D Printing Quote" : "Project Inquiry";
    // The Order ID in the subject + X-TOREO headers let the mailbox sync attach this notification
    // (and any reply to it) to the website order instead of creating a second record.
    const subject = orderCode ? `🚀 New Quote Request – ${orderCode} - TOREO` : `🚀 New Quote Request - TOREO`;

    const fileLine = data.file_name
      ? fileUrl
        ? `<a href="${esc(fileUrl)}" style="color:#1a73e8">${esc(data.file_name)}</a>`
        : esc(data.file_name)
      : "—";

    const allRows: [string, unknown][] = [
      ["Source", sourceLabel],
      ["Name", `${data.name}${data.surname ? " " + data.surname : ""}`],
      ["Email", data.email],
      ["Phone", data.phone],
      ["Company", data.company],
      ["Service", data.service],
      ["Material", data.material],
      ["Stage", data.stage],
      ["Dimensions", data.dimensions],
      ["Quantity", data.quantity],
      ["Weight (g)", data.weight_g],
      ["Print time (h)", data.print_hours],
      ["Estimated price", data.estimated_price != null ? `€${data.estimated_price.toFixed(2)}` : null],
      ["Message", data.message],
      ["Uploaded file", fileLine],
    ];

    const html = `<!doctype html><html><body style="background:#f6f6f6;margin:0;padding:24px;font-family:Arial,sans-serif">
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:640px;margin:0 auto;background:#ffffff;border-radius:8px;overflow:hidden">
        <tr><td style="padding:24px 28px;background:#0b0b0b;color:#fff">
          <div style="font-family:monospace;font-size:11px;letter-spacing:0.3em;color:#7aa8ff;text-transform:uppercase">TOREO · New Submission</div>
          <div style="font-size:22px;font-weight:bold;margin-top:6px">${esc(sourceLabel)}</div>
        </td></tr>
        <tr><td style="padding:0 8px">
          <table role="presentation" cellpadding="0" cellspacing="0" width="100%">${rowsHtml(allRows)}</table>
        </td></tr>
        <tr><td style="padding:16px 28px;color:#999;font-size:11px;font-family:monospace">Submission ID: ${esc(submissionId)}</td></tr>
      </table></body></html>`;

    const textBody = allRows
      .map(([k, v]) => `${k}: ${v ?? "—"}`)
      .join("\n");

    let emailSent = false;
    let emailError: string | null = null;

    try {
      const { resolveEmailConfig, emailLog, emailError: logEmailError, EMAIL_GATEWAY_URL } = await import(
        "@/lib/email/config.server"
      );
      const cfg = resolveEmailConfig();
      emailLog("admin-notification:start", { submissionId, configured: cfg.ok });

      if (!cfg.ok) {
        emailError = cfg.error;
        logEmailError("admin-notification:not-configured", { missing: cfg.missing });
      } else {
        const res = await fetch(EMAIL_GATEWAY_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${cfg.lovableKey}`,
            "X-Connection-Api-Key": cfg.resendKey,
          },
          body: JSON.stringify({
            from: cfg.from,
            to: [NOTIFY_EMAIL],
            reply_to: data.email,
            headers: {
              ...(orderCode ? { "X-TOREO-Order-ID": orderCode } : {}),
              ...(submissionId ? { "X-TOREO-Submission-ID": submissionId } : {}),
            },
            subject,
            html,
            text: textBody,
          }),
        });
        const raw = await res.text();
        if (!res.ok) {
          emailError = `Email provider returned ${res.status}: ${raw}`;
          logEmailError("admin-notification:provider-error", { status: res.status, body: raw.slice(0, 800) });
        } else {
          emailSent = true;
          emailLog("admin-notification:ok", { submissionId, body: raw.slice(0, 200) });
        }
      }
    } catch (e) {
      emailError = e instanceof Error ? `${e.name}: ${e.message}` : String(e);
      console.error("[email:ERROR] admin-notification:exception", emailError);
    }


    // 3. Discord webhook notification (best-effort)
    try {
      const raw = process.env.DISCORD_WEBHOOK_URL?.trim().replace(/^["']|["']$/g, "");
      const webhook = raw?.match(/https:\/\/discord(?:app)?\.com\/api\/webhooks\/\S+/)?.[0];
      if (webhook) {
        const discordEsc = (v: string) => v.replace(/[\\[\]()*_`~>|]/g, "\\$&");
        const fullName = `${data.name}${data.surname ? " " + data.surname : ""}`;
        const fields: { name: string; value: string; inline?: boolean }[] = [];
        const push = (name: string, v: unknown, inline = true) => {
          if (v === null || v === undefined || v === "") return;
          fields.push({ name, value: discordEsc(String(v)).slice(0, 1024), inline });
        };
        push("👤 Name", fullName);
        push("📧 Email", data.email);
        push("📞 Phone", data.phone);
        push("🛠️ Service", data.service);
        push("🧪 Material", data.material);
        if (data.estimated_price != null) push("💶 Estimated Price", `€${data.estimated_price.toFixed(2)}`);
        if (data.message) fields.push({ name: "📝 Message", value: discordEsc(data.message).slice(0, 1024), inline: false });
        if (data.file_name || fileUrl) {
          const safeName = discordEsc(data.file_name ?? "Download");
          fields.push({
            name: "📎 Uploaded File",
            value: fileUrl ? `[${safeName}](${fileUrl})` : (discordEsc(data.file_name ?? "—")),
            inline: false,
          });
        }

        fields.push({
          name: "🕒 Date & Time",
          value: new Date().toLocaleString("en-GB", { timeZone: "Europe/Athens" }),
          inline: false,
        });

        const res = await fetch(webhook, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: "TOREO",
            embeds: [
              {
                title: "🚀 New Quote Request",
                description: `**${sourceLabel}**`,
                color: 0x3b82f6,
                fields,
                timestamp: new Date().toISOString(),
                footer: { text: submissionId ? `ID: ${submissionId}` : "TOREO" },
              },
            ],
          }),
        });
        if (!res.ok) console.error(`Discord ${res.status}: ${await res.text()}`);
      }
    } catch (e) {
      console.error("Discord webhook failed", e);
    }


    if (submissionId) {
      await supabaseAdmin
        .from("submissions")
        .update({ email_sent: emailSent, email_error: emailError ?? customerEmailError })
        .eq("id", submissionId);
    }

    console.log(
      `[email] submission-summary ${JSON.stringify({
        submissionId,
        orderCode,
        adminEmailSent: emailSent,
        adminEmailError: emailError,
        customerEmailError,
      })}`,
    );

    await recordIntake(intakeInput, screen, {
      orderId: createdOrderId,
      submissionId: submissionId ?? null,
      processResult: screen.verdict.review ? "needs_review" : "created",
    });

    // Optional: mirror the submission into Notion (off unless enabled in admin → Email → Notion).
    // Bounded wait; any failure is logged and never affects the form response.
    if (submissionId) {
      try {
        const { syncWebsiteSubmission } = await import("@/lib/mail-sync/sync.server");
        await Promise.race([
          syncWebsiteSubmission({
            submissionId,
            name: `${data.name}${data.surname ? " " + data.surname : ""}`.trim(),
            email: data.email,
            phone: data.phone ?? null,
            service: data.service ?? null,
            message: data.message ?? null,
            orderCode,
            orderId: createdOrderId,
            trackUrl: orderCode ? `https://www.toreo.gr/track?code=${encodeURIComponent(orderCode)}` : null,
          }),
          new Promise((r) => setTimeout(r, 6000)),
        ]);
      } catch (e) {
        console.error("[mail-sync] website hook failed", e);
      }
    }


    return {
      ok: true,
      id: submissionId,
      order_code: orderCode,
      emailSent,
      // surfaced so the UI can tell the customer the confirmation email failed
      confirmationEmailSent: customerEmailError === null,
      emailError: customerEmailError ?? emailError,
    };
  });
