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


export type FallbackCookieOptions = {
  httpOnly: true;
  secure: true;
  sameSite: "lax" | "none";
  partitioned?: true;
  path: "/";
};

/** Only real Lovable preview hosts need a cross-site iframe cookie. */
export function isLovablePreviewHost(host: string | null | undefined): boolean {
  if (!host) return false;
  try {
    const hostname = new URL(`https://${host.trim()}`).hostname.toLowerCase();
    return (hostname.startsWith("id-preview--") && hostname.endsWith(".lovable.app")) ||
      hostname.endsWith(".lovableproject.com");
  } catch {
    return false;
  }
}

/** Production keeps the existing Lax cookie; exact preview hosts use partitioned cross-site cookies. */
export function fallbackCookieOptions(host: string | null | undefined): FallbackCookieOptions {
  if (isLovablePreviewHost(host))
    return { httpOnly: true, secure: true, sameSite: "none", partitioned: true, path: "/" };
  return { httpOnly: true, secure: true, sameSite: "lax", path: "/" };
}

/** SameSite=None removes the browser's cross-site request protection, so check Origin on previews. */
export function fallbackOriginAllowed(host: string | null | undefined, origin: string | null | undefined): boolean {
  if (!isLovablePreviewHost(host) || origin == null) return true;
  try {
    return new URL(origin.trim()).origin === new URL(`https://${host?.trim()}`).origin;
  } catch {
    return false;
  }
}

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
