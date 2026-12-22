/* eslint-disable @typescript-eslint/no-explicit-any -- service-role client follows the existing untyped admin-client pattern */
// Records component health and alerts the owner (3 failures in a row, at most daily, once on recovery).
import { HEALTH_TEXT, attemptDue, healthTransition, type Component, type HealthRow } from "./health";

async function db() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin as any;
}

export async function getHealthRows(): Promise<HealthRow[]> {
  const { data, error } = await (await db()).from("system_health").select("*");
  if (error) throw new Error(error.message);
  return (data ?? []) as HealthRow[];
}

/** Never throws: health bookkeeping must not break the work it observes. */
export async function recordHealth(component: Component, ok: boolean, error?: string | null) {
  try {
    const client = await db();
    const { data: prev } = await client.from("system_health").select("*").eq("component", component).maybeSingle();
    if (!prev) return;
    const { patch, alert } = healthTransition(prev as HealthRow, ok, error ?? null, Date.now());
    await client
      .from("system_health")
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("component", component);
    if (!alert) return;
    const t = HEALTH_TEXT[component];
    const { notifyOwner } = await import("./owner-alert.server");
    await notifyOwner(
      alert === "failure"
        ? {
            title: `Πρόβλημα: ${t.name}`,
            body: `${t.fail}\n\nΤι να κάνετε: ${t.todo}\n\nΣφάλμα: ${(error ?? "άγνωστο").slice(0, 200)}`,
            kind: "system",
            link: "/admin",
            push: true,
            noEmail: component === "email",
          }
        : {
            title: `Αποκαταστάθηκε: ${t.name}`,
            body: t.ok,
            kind: "system",
            link: "/admin",
            push: true,
          },
    );
  } catch (e) {
    console.error("[health] record failed", e instanceof Error ? e.message : String(e));
  }
}

export async function componentDue(component: Component): Promise<boolean> {
  try {
    const { data } = await (await db())
      .from("system_health")
      .select("next_attempt_at")
      .eq("component", component)
      .maybeSingle();
    return attemptDue(data ?? null, Date.now());
  } catch {
    return true;
  }
}

/** Admin "try again now": clears the waiting period, keeps the failure history. */
export async function clearBackoff(component: Component) {
  await (await db()).from("system_health").update({ next_attempt_at: null }).eq("component", component);
}
