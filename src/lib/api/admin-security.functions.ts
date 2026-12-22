import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

/** Server verifies the bearer token, admin role and aal2 before logging success. */
export const adminPersonalCheck = createServerFn({ method: "POST" }).handler(async () => {
  const { adminAccess, logAdminAuth } = await import("@/lib/admin/guard.server");
  const { decision, facts } = await adminAccess();
  if (decision.ok && decision.via === "mfa") {
    await logAdminAuth("admin_login_success", decision.actor, { method: "totp" });
    return { ok: true, needsMfa: false, isAdmin: true };
  }
  if (facts.user && facts.isAdmin) return { ok: false, needsMfa: true, isAdmin: true };
  await logAdminAuth("admin_login_failed", facts.user?.email ?? "unknown", { method: "personal", reason: "not_admin" });
  return { ok: false, needsMfa: false, isAdmin: false };
});

/** Browser auth failures cannot reveal credentials; the endpoint accepts only a reason code. */
export const adminReportLoginFailure = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ reason: z.enum(["credentials", "totp"]) }).parse(d))
  .handler(async ({ data }) => {
    const { enforceRateLimit } = await import("@/lib/rate-limit.server");
    await enforceRateLimit("admin_login_report");
    const { rateLimit } = await import("@/lib/rate-limit.server");
    if (data.reason === "totp") await rateLimit("admin_login_fail");
    const { logAdminAuth } = await import("@/lib/admin/guard.server");
    await logAdminAuth("admin_login_failed", "unknown", { method: "personal", reason: data.reason });
    return { ok: true };
  });

export const adminSecurityGet = createServerFn({ method: "GET" }).handler(async () => {
  const { requireAdmin, fallbackEnabled } = await import("@/lib/admin/guard.server");
  const a = await requireAdmin();
  return { via: a.via, actor: a.actor, fallbackEnabled: await fallbackEnabled(), canDisable: a.via === "mfa" };
});

export const adminSecuritySetFallback = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ enabled: z.boolean() }).parse(d))
  .handler(async ({ data }) => {
    const { setFallbackEnabled } = await import("@/lib/admin/guard.server");
    return setFallbackEnabled(data.enabled);
  });

/** Personal email/password sign-in is limited and logged here; Auth still owns the session and MFA. */
export const adminPersonalLogin = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ email: z.string().email().max(320), password: z.string().min(1).max(200) }).parse(d))
  .handler(async ({ data }) => {
    const { rateLimit, clientIp } = await import("@/lib/rate-limit.server");
    const { rateLimitErrorText } = await import("@/lib/rate-limit");
    const key = clientIp();
    const [limit,global] = await Promise.all([rateLimit("admin_login_fail", key, { increment: false }),rateLimit("admin_login_fail_global", "all", {increment:false})]);
    if (!limit.allowed || !global.allowed) return { ok: false as const, error: rateLimitErrorText(Math.max(limit.retryAfter,global.retryAfter)), session: null };
    const { createClient } = await import("@supabase/supabase-js");
    const auth = createClient(process.env["SUPABASE_URL"]!, process.env["SUPABASE_PUBLISHABLE_KEY"]!, { auth: { persistSession: false, autoRefreshToken: false } });
    const r = await auth.auth.signInWithPassword(data);
    const { logAdminAuth } = await import("@/lib/admin/guard.server");
    if (r.error || !r.data.session) {
      await Promise.all([rateLimit("admin_login_fail", key),rateLimit("admin_login_fail_global", "all")]);
      await logAdminAuth("admin_login_failed", "unknown", { method: "personal", reason: "credentials" });
      return { ok: false as const, error: "Το email ή ο κωδικός δεν είναι σωστός.", session: null };
    }
    const caller = createClient(process.env["SUPABASE_URL"]!, process.env["SUPABASE_PUBLISHABLE_KEY"]!, {
      global: { headers: { Authorization: `Bearer ${r.data.session.access_token}` } }, auth: { persistSession: false, autoRefreshToken: false },
    });
    const roles = await caller.from("user_roles").select("role").eq("user_id", r.data.user.id).eq("role", "admin").maybeSingle();
    if (!roles.data) {
      await Promise.all([rateLimit("admin_login_fail", key),rateLimit("admin_login_fail_global", "all")]);
      await logAdminAuth("admin_login_failed", r.data.user.email ?? "unknown", { method: "personal", reason: "not_admin" });
      return { ok: false as const, error: "Ο λογαριασμός δεν έχει πρόσβαση στη διαχείριση.", session: null };
    }
    // This is a first-factor session only; every admin function still denies it until aal2.
    return { ok: true as const, error: null, session: { access_token: r.data.session.access_token, refresh_token: r.data.session.refresh_token } };
  });
