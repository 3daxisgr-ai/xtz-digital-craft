// Pure admin access rules (unit-tested). The server guard in guard.server.ts gathers the facts.
export type AdminVia = "mfa" | "fallback";

export interface GuardFacts {
  /** Verified Supabase Auth user (token signature checked on the server), or null. */
  user: { id: string; email: string | null } | null;
  /** The verified user has the admin role in user_roles. */
  isAdmin: boolean;
  /** Authenticator assurance level claim of the verified token ("aal2" = 2FA verified). */
  aal: string | null;
  /** A valid temporary-password session cookie is present. */
  fallbackSession: boolean;
  /** Server-side setting: the temporary shared password is still allowed. */
  fallbackEnabled: boolean;
  /** ADMIN_PASSWORD exists and is not empty. */
  passwordConfigured: boolean;
}

export type GuardDecision =
  | { ok: true; via: AdminVia; userId: string | null; actor: string }
  | { ok: false; reason: "no_session" | "not_admin" | "mfa_required" };

/** The temporary password works only while the setting is on AND a real password is configured. */
export function fallbackUsable(f: Pick<GuardFacts, "fallbackEnabled" | "passwordConfigured">) {
  return f.fallbackEnabled && f.passwordConfigured;
}

export function decideAdminAccess(f: GuardFacts): GuardDecision {
  if (f.user && f.isAdmin && f.aal === "aal2")
    return { ok: true, via: "mfa", userId: f.user.id, actor: f.user.email ?? f.user.id };
  if (f.fallbackSession && fallbackUsable(f))
    return { ok: true, via: "fallback", userId: null, actor: "admin" };
  if (f.user && !f.isAdmin) return { ok: false, reason: "not_admin" };
  if (f.user && f.isAdmin) return { ok: false, reason: "mfa_required" };
  return { ok: false, reason: "no_session" };
}

/** Only a personally signed-in admin with verified 2FA may switch the temporary password off. */
export function canDisableFallback(d: GuardDecision) {
  return d.ok && d.via === "mfa";
}

/** Constant-time comparison of two equal-purpose byte strings (compare digests, not raw input). */
export function constantTimeEqual(a: Uint8Array, b: Uint8Array) {
  let diff = a.length ^ b.length;
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  return diff === 0;
}
