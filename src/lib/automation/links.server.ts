/* eslint-disable @typescript-eslint/no-explicit-any -- service-role rows match the existing admin pattern */
// Single-purpose offer response capability. Raw tokens go only in the customer email; database stores hashes.
export async function tokenHash(token: string) {
  const bytes = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token)));
  return [...bytes].map((b) => b.toString(16).padStart(2,"0")).join("");
}
export async function createOfferLink(db: any, doc: { id: string; order_id: string; pdf_sha256?: string }) {
  // Stable per approved document so provider idempotency retries use the exact same email body.
  // The signing key is server-only. This is a random-looking capability, not a guessable document ID.
  const secret = process.env["SUPABASE_SERVICE_ROLE_KEY"];
  if (!secret) throw new Error("Δεν είναι διαθέσιμος ο ασφαλής σύνδεσμος προσφοράς.");
  const key = await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  const signature = new Uint8Array(await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(`offer-response:${doc.id}:${doc.pdf_sha256 ?? ""}`)));
  const token = [...signature].map((b)=>b.toString(16).padStart(2,"0")).join("");
  const hash=await tokenHash(token);
  const { error } = await db.from("offer_response_links").upsert({ token_hash: hash, document_id: doc.id, order_id: doc.order_id, expires_at: new Date(Date.now() + 15 * 86_400_000).toISOString() }, {onConflict:"token_hash",ignoreDuplicates:true});
  if (error) throw new Error(error.message);
  return `https://www.toreo.gr/offer-response?token=${token}`;
}
