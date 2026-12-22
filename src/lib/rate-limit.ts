// Request limits (pure config + messages). Counting is atomic in the database (rate_limit_hit).
// Limits are generous on purpose: a normal customer never reaches them.
export interface Limit {
  max: number;
  windowSeconds: number;
}

export const LIMITS = {
  admin_login_fail: { max: 5, windowSeconds: 15 * 60 },
  admin_login_fail_global: { max: 30, windowSeconds: 15 * 60 },
  admin_login_report: { max: 20, windowSeconds: 15 * 60 },
  submit_form: { max: 10, windowSeconds: 60 * 60 },
  submit_form_email: { max: 6, windowSeconds: 60 * 60 },
  upload_authorize: { max: 40, windowSeconds: 60 * 60 },
  track_order: { max: 40, windowSeconds: 15 * 60 },
  track_message: { max: 12, windowSeconds: 60 * 60 },
  track_change: { max: 8, windowSeconds: 60 * 60 },
  public_ai: { max: 30, windowSeconds: 60 * 60 },
  offer_link: { max: 40, windowSeconds: 15 * 60 },
} as const satisfies Record<string, Limit>;

export type LimitName = keyof typeof LIMITS;

export const RATE_LIMIT_PREFIX = "RATE_LIMITED";

export function rateLimitMessage(retryAfterSeconds: number) {
  const m = Math.max(1, Math.ceil(retryAfterSeconds / 60));
  return {
    GR: `Πάρα πολλές προσπάθειες. Δοκιμάστε ξανά σε ${m} ${m === 1 ? "λεπτό" : "λεπτά"}.`,
    EN: `Too many attempts. Please try again in ${m} minute${m === 1 ? "" : "s"}.`,
  };
}

/** One error text both languages can read; forms show it as-is. */
export function rateLimitErrorText(retryAfterSeconds: number) {
  const t = rateLimitMessage(retryAfterSeconds);
  return `${t.GR} / ${t.EN}`;
}

export function isRateLimitError(e: unknown) {
  return e instanceof Error && e.message.includes("Πάρα πολλές προσπάθειες");
}

export interface LimitResult {
  allowed: boolean;
  retryAfter: number;
}

/**
 * Ask the database counter. `rpc` is the service-role client's rpc function.
 * Fails open: a limiter outage must never block a customer.
 */
export async function checkLimit(
  rpc: (fn: string, args: Record<string, unknown>) => PromiseLike<{ data: unknown; error: unknown }>,
  name: LimitName,
  keyHash: string,
  increment = true,
): Promise<LimitResult> {
  const l = LIMITS[name];
  const outage = { allowed: !name.startsWith("admin_login"), retryAfter: name.startsWith("admin_login") ? 60 : 0 };
  try {
    const { data, error } = await rpc("rate_limit_hit", {
      _bucket: name,
      _key_hash: keyHash,
      _window_seconds: l.windowSeconds,
      _max: l.max,
      _increment: increment,
    });
    if (error) return outage;
    const row = (Array.isArray(data) ? data[0] : data) as
      | { allowed?: boolean; retry_after?: number }
      | null
      | undefined;
    if (!row || typeof row.allowed !== "boolean") return outage;
    return { allowed: row.allowed, retryAfter: row.allowed ? 0 : Number(row.retry_after ?? l.windowSeconds) };
  } catch {
    return outage;
  }
}
