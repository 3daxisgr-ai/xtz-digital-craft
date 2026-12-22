// Only the customer estimate is public. Internal costs, margin, overrides and AI output never leave the server.
export function customerAnalysis(a: Record<string, unknown> | null | undefined) {
 if (!a) return null;
 return { id: typeof a["id"] === "string" ? a["id"] : null,
   quote_price_eur: Number.isFinite(Number(a["quote_price_eur"])) ? Number(a["quote_price_eur"]) : null,
   locked_until: typeof a["locked_until"] === "string" ? a["locked_until"] : null,
   created_at: typeof a["created_at"] === "string" ? a["created_at"] : null };
}
