// Site intake is the primary destination; mirror outages cannot change intake's result.
export interface IntakeStepResult { stored: number; pending: number }
export async function intakeThenMirror(
  intake: () => Promise<IntakeStepResult>,
  mirror: () => Promise<void>,
): Promise<IntakeStepResult & { mirrorOk: boolean; mirrorError: string | null }> {
  const r = await intake(); // only intake failure can fail the run
  try {
    await mirror();
    return { ...r, mirrorOk: true, mirrorError: null };
  } catch (e) {
    return { ...r, mirrorOk: false, mirrorError: e instanceof Error ? e.message : String(e) };
  }
}

/** A checkpoint may advance only after every fetched message up to that UID was stored. */
export function storedCheckpoint(before: number, fetched: number[], stored: Set<number>) {
  let checkpoint = before;
  for (const uid of [...fetched].sort((a, b) => a - b)) {
    if (!stored.has(uid)) break;
    checkpoint = uid;
  }
  return checkpoint;
}
