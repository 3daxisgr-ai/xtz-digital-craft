/* eslint-disable @typescript-eslint/no-explicit-any -- service-role client follows the existing untyped admin-client pattern */
// Server-only request limiter. Keys are salted SHA-256 hashes: no raw IP address is ever stored.
import { getRequestHeader } from "@tanstack/react-start/server";
import { checkLimit, rateLimitErrorText, type LimitName, type LimitResult } from "./rate-limit";

export function clientIp(): string {
  try {
    const ip =
      getRequestHeader("cf-connecting-ip") ||
      (getRequestHeader("x-forwarded-for") ?? "").split(",")[0]?.trim() ||
      getRequestHeader("x-real-ip");
    return ip || "unknown";
  } catch {
    return "unknown";
  }
}

export async function hashKey(...parts: string[]): Promise<string> {
  const pepper = process.env["SUPABASE_SERVICE_ROLE_KEY"] ?? "";
  const bytes = new TextEncoder().encode(`${pepper}|${parts.join("|")}`);
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  return [...digest].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 48);
}

/** Count one request for this limit. `key` defaults to the caller's (hashed) IP address. */
export async function rateLimit(
  name: LimitName,
  key?: string,
  opts: { increment?: boolean } = {},
): Promise<LimitResult> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const db = supabaseAdmin as any;
  return checkLimit(
    (fn, args) => db.rpc(fn, args),
    name,
    await hashKey(name, key ?? clientIp()),
    opts.increment ?? true,
  );
}

/** Throws a bilingual, customer-readable error when the limit is exceeded. */
export async function enforceRateLimit(name: LimitName, key?: string) {
  const r = await rateLimit(name, key);
  if (!r.allowed) throw new Error(rateLimitErrorText(r.retryAfter));
}
