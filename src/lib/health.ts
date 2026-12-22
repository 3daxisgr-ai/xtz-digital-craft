// System health rules (pure, unit-tested). Rows live in system_health; alerts in health.server.ts.
export type Component = "mailbox" | "notion" | "email" | "jobs";
export const COMPONENTS: Component[] = ["mailbox", "notion", "email", "jobs"];

export const ALERT_AFTER_FAILURES = 3;
export const ALERT_REPEAT_MS = 24 * 60 * 60 * 1000;
export const BACKOFF_BASE_MS = 5 * 60 * 1000;
export const BACKOFF_MAX_MS = 6 * 60 * 60 * 1000;

export interface HealthRow {
  component: string;
  ok: boolean | null;
  consecutive_failures: number;
  last_success_at: string | null;
  last_failure_at: string | null;
  last_error: string | null;
  next_attempt_at: string | null;
  alert_open: boolean;
  last_alert_at: string | null;
}

export function backoffMs(failures: number) {
  return Math.min(BACKOFF_MAX_MS, BACKOFF_BASE_MS * 2 ** Math.max(0, failures - 1));
}

/** Next state after one check, and whether the owner must be told (at most once a day; once on recovery). */
export function healthTransition(
  prev: HealthRow,
  ok: boolean,
  error: string | null,
  nowMs: number,
): { patch: Partial<HealthRow>; alert: "failure" | "recovery" | null } {
  const now = new Date(nowMs).toISOString();
  if (ok) {
    return {
      patch: {
        ok: true,
        consecutive_failures: 0,
        last_success_at: now,
        next_attempt_at: null,
        alert_open: false,
      },
      alert: prev.alert_open ? "recovery" : null,
    };
  }
  const failures = (prev.consecutive_failures ?? 0) + 1;
  const lastAlert = prev.last_alert_at ? Date.parse(prev.last_alert_at) : null;
  const due =
    failures >= ALERT_AFTER_FAILURES && (lastAlert === null || nowMs - lastAlert >= ALERT_REPEAT_MS);
  return {
    patch: {
      ok: false,
      consecutive_failures: failures,
      last_failure_at: now,
      last_error: (error ?? "Άγνωστο σφάλμα").slice(0, 300),
      next_attempt_at: new Date(nowMs + backoffMs(failures)).toISOString(),
      alert_open: prev.alert_open || due,
      ...(due ? { last_alert_at: now } : {}),
    },
    alert: due ? "failure" : null,
  };
}

/** May this component be tried now? (Used for the optional Notion mirror.) */
export function attemptDue(row: Pick<HealthRow, "next_attempt_at"> | null, nowMs: number) {
  return !row?.next_attempt_at || Date.parse(row.next_attempt_at) <= nowMs;
}

export const HEALTH_TEXT: Record<Component, { name: string; ok: string; fail: string; todo: string }> = {
  mailbox: {
    name: "Εισερχόμενα email",
    ok: "Τα email του info@toreo.gr διαβάζονται και αποθηκεύονται κανονικά.",
    fail: "Δεν μπορέσαμε να διαβάσουμε το mailbox.",
    todo: "Ελέγξτε ότι ο κωδικός του info@toreo.gr δεν άλλαξε. Αν άλλαξε, ενημερώστε τον στις ρυθμίσεις του έργου (PAPAKI_EMAIL_PASSWORD).",
  },
  notion: {
    name: "Notion (αντίγραφο)",
    ok: "Το Notion ενημερώνεται κανονικά.",
    fail: "Το Notion δεν δέχεται τη σύνδεση. Τα email αποθηκεύονται κανονικά εδώ· μόνο το αντίγραφο στο Notion περιμένει.",
    todo: "Επανασυνδέστε το Notion από τις Συνδέσεις (Connectors) του έργου και πατήστε «Δοκιμή ξανά». Δεν χάνεται τίποτα· θα συμπληρωθεί αυτόματα.",
  },
  email: {
    name: "Εξερχόμενα email",
    ok: "Τα email προς πελάτες στέλνονται κανονικά.",
    fail: "Η αποστολή email απέτυχε.",
    todo: "Δείτε το ιστορικό email για το σφάλμα και ελέγξτε τη σύνδεση αποστολής email (Resend) στις Συνδέσεις του έργου.",
  },
  jobs: {
    name: "Προγραμματισμένες εργασίες",
    ok: "Ο αυτόματος έλεγχος τρέχει κάθε λίγα λεπτά.",
    fail: "Ο αυτόματος έλεγχος δεν έχει τρέξει πρόσφατα.",
    todo: "Βεβαιωθείτε ότι το site είναι δημοσιευμένο. Αν συνεχίζεται, ανοίξτε Ρυθμίσεις → Email → Notion και δείτε την κατάσταση του χρονοδιαγράμματος.",
  },
};

/** The scheduler cannot report its own silence, so staleness is judged when the card is read. */
export const JOBS_STALE_MS = 20 * 60 * 1000;
export function jobsStale(lastSuccessAt: string | null, nowMs: number) {
  return !lastSuccessAt || nowMs - Date.parse(lastSuccessAt) > JOBS_STALE_MS;
}
