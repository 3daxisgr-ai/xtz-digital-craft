/* eslint-disable @typescript-eslint/no-explicit-any -- service-role client follows the existing untyped admin-client pattern */
// The ONE server-only admin guard. Every admin server function calls requireAdmin().
// Access = (Supabase Auth user + admin role + verified 2FA) OR, while the owner keeps it enabled,
// the temporary ADMIN_PASSWORD session. Decision rules are pure and tested in guard.ts.
import { getRequestHeader, useSession } from "@tanstack/react-start/server";
import { createClient } from "@supabase/supabase-js";
import {
  canDisableFallback,
  constantTimeEqual,
  decideAdminAccess,
  fallbackCookieOptions,
  fallbackOriginAllowed,
  fallbackUsable,
  type GuardDecision,
  type GuardFacts,
} from "./guard";

const SESSION_NAME = "toreo_admin_tmp";
const SESSION_MAX_AGE = 60 * 60 * 8;
type FallbackSession = { authed?: boolean; ts?: number };

async function sha256(text: string) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
}
const hex = (b: Uint8Array) => [...b].map((x) => x.toString(16).padStart(2, "0")).join("");

/** The configured temporary password, or null when missing/empty (then no session can exist). */
function adminPassword(): string | null {
  const p = process.env["ADMIN_PASSWORD"];
  return typeof p === "string" && p.trim().length > 0 ? p : null;
}

/** Cookie session for the temporary password. The signing key comes only from the secret. */
async function fallbackSession() {
  const pw = adminPassword();
  if (!pw) return null;
  let host: string | null = null;
  let origin: string | null = null;
  try {
    host = getRequestHeader("host") ?? null;
    origin = getRequestHeader("origin") ?? null;
  } catch {
    /* outside a request: retain the safe production cookie defaults */
  }
  if (!fallbackOriginAllowed(host, origin)) return null;
  // The same config is used for creation, reads and clear(), including cookie attributes.
  // eslint-disable-next-line react-hooks/rules-of-hooks -- TanStack server session helper, not a React hook
  return useSession<FallbackSession>({
    password: hex(await sha256(`toreo-admin-session:v2:${pw}`)),
    name: SESSION_NAME,
    maxAge: SESSION_MAX_AGE,
    cookie: fallbackCookieOptions(host),
  });
}

async function db() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin as any;
}

export async function fallbackEnabled(): Promise<boolean> {
  try {
    const { data, error } = await (await db())
      .from("admin_security_settings")
      .select("fallback_password_enabled")
      .eq("id", 1)
      .maybeSingle();
    if (error || !data) return false; // fail closed
    return data.fallback_password_enabled === true;
  } catch {
    return false;
  }
}

/** Verified Supabase user from the request's bearer token, with role and assurance level. */
async function verifiedUser(): Promise<Pick<GuardFacts, "user" | "isAdmin" | "aal">> {
  const none = { user: null, isAdmin: false, aal: null };
  try {
    const header = getRequestHeader("authorization") ?? "";
    if (!header.startsWith("Bearer ")) return none;
    const token = header.slice(7).trim();
    const url = process.env["SUPABASE_URL"];
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!token || !url || !key) return none;
    const client = createClient(url, key, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await client.auth.getClaims(token);
    const claims = data?.claims as Record<string, unknown> | undefined;
    const sub = typeof claims?.["sub"] === "string" ? (claims["sub"] as string) : null;
    if (error || !sub) return none;
    const verified = await client.auth.getUser(token);
    if (verified.error || verified.data.user?.id !== sub) return none;
    // Role is read as the caller (RLS: users see only their own roles), never from the token.
    const { data: role } = await client
      .from("user_roles")
      .select("role")
      .eq("user_id", sub)
      .eq("role", "admin")
      .maybeSingle();
    return {
      user: { id: sub, email: typeof claims?.["email"] === "string" ? (claims["email"] as string) : null },
      isAdmin: !!role,
      aal: typeof claims?.["aal"] === "string" ? (claims["aal"] as string) : null,
    };
  } catch {
    return none;
  }
}

export async function adminAccess(): Promise<{ decision: GuardDecision; facts: GuardFacts }> {
  const [user, enabled, session] = await Promise.all([
    verifiedUser(),
    fallbackEnabled(),
    fallbackSession().catch(() => null),
  ]);
  const facts: GuardFacts = {
    ...user,
    fallbackSession: session?.data.authed === true,
    fallbackEnabled: enabled,
    passwordConfigured: adminPassword() !== null,
  };
  return { decision: decideAdminAccess(facts), facts };
}

export type AdminActor = Extract<GuardDecision, { ok: true }>;

/** Throws "Unauthorized" unless the caller is a verified admin. Use in every admin server function. */
export async function requireAdmin(): Promise<AdminActor> {
  const { decision } = await adminAccess();
  if (!decision.ok) throw new Error("Unauthorized");
  return decision;
}

export async function isAdminRequest(): Promise<boolean> {
  return (await adminAccess()).decision.ok;
}

/** For changes to the sign-in rules themselves: personal account with verified 2FA only. */
export async function requireAdminMfa(): Promise<AdminActor> {
  const { decision } = await adminAccess();
  if (!canDisableFallback(decision)) throw new Error("Απαιτείται σύνδεση με προσωπικό λογαριασμό και 2FA.");
  return decision as AdminActor;
}

function requestMeta() {
  let ip: string | null = null;
  let ua: string | null = null;
  try {
    ip =
      getRequestHeader("cf-connecting-ip") ||
      (getRequestHeader("x-forwarded-for") ?? "").split(",")[0]?.trim() ||
      null;
    ua = (getRequestHeader("user-agent") ?? "").slice(0, 300) || null;
  } catch {
    /* outside a request */
  }
  return { ip, ua };
}

/** Activity-log entry for a sign-in attempt. Never receives or stores a password or code. */
export async function logAdminAuth(
  action: "admin_login_success" | "admin_login_failed" | "admin_logout" | "admin_fallback_disabled" | "admin_fallback_enabled",
  actor: string,
  details: Record<string, string | number | boolean | null>,
) {
  try {
    const { ip, ua } = requestMeta();
    await (await db()).from("admin_activity_log").insert({
      actor,
      action,
      target_type: "auth",
      details,
      ip,
      user_agent: ua,
    });
  } catch (e) {
    console.error("[admin-guard] auth log failed", e instanceof Error ? e.message : String(e));
  }
}

export type FallbackLoginResult =
  | { ok: true }
  | { ok: false; reason: "disabled" | "locked" | "invalid"; retryAfter?: number };

/** Temporary-password sign-in: constant-time compare, lock after repeated failures, logged. */
export async function loginWithFallback(password: string): Promise<FallbackLoginResult> {
  const expected = adminPassword();
  const usable = fallbackUsable({ fallbackEnabled: await fallbackEnabled(), passwordConfigured: expected !== null });
  if (!usable || !expected) {
    await logAdminAuth("admin_login_failed", "unknown", { method: "temporary_password", reason: "disabled" });
    return { ok: false, reason: "disabled" };
  }
  const { rateLimit } = await import("@/lib/rate-limit.server");
  const [mine, everyone] = await Promise.all([
    rateLimit("admin_login_fail", undefined, { increment: false }),
    rateLimit("admin_login_fail_global", "all", { increment: false }),
  ]);
  if (!mine.allowed || !everyone.allowed) {
    await logAdminAuth("admin_login_failed", "unknown", { method: "temporary_password", reason: "locked" });
    return { ok: false, reason: "locked", retryAfter: Math.max(mine.retryAfter, everyone.retryAfter) };
  }
  const [a, b] = await Promise.all([sha256(password), sha256(expected)]);
  if (!constantTimeEqual(a, b)) {
    await Promise.all([rateLimit("admin_login_fail"), rateLimit("admin_login_fail_global", "all")]);
    await logAdminAuth("admin_login_failed", "unknown", { method: "temporary_password", reason: "invalid" });
    await new Promise((r) => setTimeout(r, 400));
    return { ok: false, reason: "invalid" };
  }
  const session = await fallbackSession();
  if (!session) return { ok: false, reason: "disabled" };
  await session.update({ authed: true, ts: Date.now() });
  await logAdminAuth("admin_login_success", "admin", { method: "temporary_password" });
  return { ok: true };
}

export async function logoutFallback() {
  const session = await fallbackSession().catch(() => null);
  if (session?.data.authed) {
    await session.clear();
    await logAdminAuth("admin_logout", "admin", { method: "temporary_password" });
  }
}

/** Only a 2FA-verified personal admin can switch the temporary password off (or back on). */
export async function setFallbackEnabled(enabled: boolean) {
  const actor = await requireAdminMfa();
  const now = new Date().toISOString();
  const { error } = await (await db())
    .from("admin_security_settings")
    .update({
      fallback_password_enabled: enabled,
      fallback_disabled_at: enabled ? null : now,
      fallback_disabled_by: enabled ? null : actor.actor,
      updated_at: now,
    })
    .eq("id", 1);
  if (error) throw new Error(error.message);
  await logAdminAuth(enabled ? "admin_fallback_enabled" : "admin_fallback_disabled", actor.actor, { method: "2fa" });
  return { enabled };
}
