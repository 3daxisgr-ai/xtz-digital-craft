// Pure automated workflow rules. AI-produced prices are never used here.
export const DAY = 86_400_000;
export const MAX_ATTEMPTS = 3;
export const RETRY_DELAY_MS = 5 * 60_000;
export const AUTOMATION_TEXT = {
  draft_offer: { name: "Προετοιμασία αιτήματος & προσφοράς", description: "Για κάθε νέο αίτημα, ετοιμάζει περίληψη, ελλείψεις και πρόχειρη προσφορά. Δεν στέλνει τίποτα. Όταν λείπουν στοιχεία, η τιμή μένει κενή." },
  offer_reminder: { name: "Πρώτη υπενθύμιση προσφοράς", description: "Στέλνει μια ευγενική υπενθύμιση μόνο αν δεν έχει απαντήσει ο πελάτης. Σταματά σε απάντηση, αποδοχή, απόρριψη ή ακύρωση." },
  offer_final_reminder: { name: "Τελική υπενθύμιση προσφοράς", description: "Στέλνει μία τελευταία υπενθύμιση. Σταματά αμέσως σε οποιαδήποτε απάντηση του πελάτη." },
  acceptance_production: { name: "Αποδοχή → προετοιμασία παραγωγής", description: "Ενημερώνει τον ιδιοκτήτη και ετοιμάζει εργασία παραγωγής όταν ο πελάτης αποδεχτεί. Δεν ξεκινά μηχανή και δεν στέλνει email στον πελάτη." },
  shipping_prompt: { name: "Υπενθύμιση συσκευασίας & αποστολής", description: "Όταν τελειώσει η παραγωγή, ζητά από τον ιδιοκτήτη να ετοιμάσει τη συσκευασία και την αποστολή." },
  review_request: { name: "Αίτημα αξιολόγησης", description: "Στέλνει μία μόνο πρόσκληση για αξιολόγηση μετά την παράδοση, αν ο πελάτης δεν έχει ήδη αξιολογήσει." },
} as const;
export type AutomationKey = keyof typeof AUTOMATION_TEXT;
export interface AutomationSetting { key: AutomationKey; enabled: boolean; enabled_at: string | null; delay_days: number | null; emails_customer: boolean }
export function eventAfterActivation(s: Pick<AutomationSetting, "enabled" | "enabled_at">, eventAt: string | null) {
  return s.enabled && !!s.enabled_at && !!eventAt && Date.parse(eventAt) >= Date.parse(s.enabled_at);
}
export function reminderDue(p: {
  setting: AutomationSetting; sentAt: string | null; documentStatus: string; orderStatus: string;
  hasReply: boolean; hasDecision: boolean; approvedHash: string | null; pdfHash: string | null; now: number;
}) {
  if (!eventAfterActivation(p.setting, p.sentAt) || p.documentStatus !== "sent") return false;
  if (!p.approvedHash || p.approvedHash !== p.pdfHash || p.hasReply || p.hasDecision) return false;
  if (!["quote_sent", "awaiting_approval", "quote_received", "engineering_review"].includes(p.orderStatus)) return false;
  return p.now >= Date.parse(p.sentAt!) + (p.setting.delay_days ?? 3) * DAY;
}
export function reviewDue(p: { setting: AutomationSetting; deliveredAt: string | null; hasReview: boolean; orderStatus: string; now: number }) {
  return !p.hasReview && p.orderStatus === "delivered" && eventAfterActivation(p.setting, p.deliveredAt)
    && p.now >= Date.parse(p.deliveredAt!) + (p.setting.delay_days ?? 5) * DAY;
}
export function canRetry(p: { status: string; attempts: number; updated_at: string }, now: number) {
  return p.status === "failed" && p.attempts < MAX_ATTEMPTS && now - Date.parse(p.updated_at) >= RETRY_DELAY_MS;
}
export function approvedForSend(d: { status: string; pdf_sha256: string | null; approved_pdf_sha256: string | null; approved_at: string | null; price_missing?: boolean }, expectedHash: string) {
  return ["approved", "failed"].includes(d.status) && !!d.approved_at && !d.price_missing
    && !!d.pdf_sha256 && d.pdf_sha256 === d.approved_pdf_sha256 && d.pdf_sha256 === expectedHash;
}
/** Deterministic pricing snapshots only (never submissions.estimated_price or AI suggested prices). */
export function draftPrice(a: { pricing_engine_version?: string | null; quote_price_eur?: number | null } | null, quantity: unknown) {
  const q = Number(quantity);
  const total = Number(a?.quote_price_eur);
  if (!a?.pricing_engine_version || !Number.isFinite(total) || total <= 0 || !Number.isFinite(q) || q <= 0) return null;
  return Math.round(total / q * 100) / 100;
}
export function requestSummary(o: { service?: string | null; material?: string | null; dimensions?: string | null; quantity?: string | null; message?: string | null }) {
  const fields = [["Υπηρεσία", o.service], ["Υλικό", o.material], ["Διαστάσεις", o.dimensions], ["Ποσότητα", o.quantity]] as const;
  return { summary: [...fields.filter(([,v]) => !!v).map(([k,v]) => `${k}: ${v}`), o.message ?? ""].filter(Boolean).join("\n").slice(0, 1500), missing: fields.filter(([,v]) => !v).map(([k]) => k) };
}
export function responseLinkUsable(l: { purpose: string; expires_at: string; used_at: string | null }, now: number) {
  return l.purpose === "offer_response" && !l.used_at && Date.parse(l.expires_at) > now;
}
export function mayRespond(method: string, confirmed: boolean, l: Parameters<typeof responseLinkUsable>[0], now: number) {
  return method === "POST" && confirmed && responseLinkUsable(l, now);
}
/** An admin's draft approval is not a customer's acceptance. */
export function isCustomerAcceptance(decision: { new_status: string; decision_origin: string }) {
  return decision.new_status === "accepted" && decision.decision_origin === "customer";
}
