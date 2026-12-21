// Works out the next occurrence of a client's recurring call. Brisbane has no daylight saving (UTC+10).
const OFFSET_MS = 10 * 60 * 60 * 1000;

export type RecurringCall = { weekday: number; time: string; cadence: string };

export function nextRecurringCall(r: { callWeekday: number | null; callTime: string | null; callCadence: string | null }, now = new Date()): Date | null {
  if (r.callWeekday == null || !r.callTime || !/^\d{1,2}:\d{2}$/.test(r.callTime)) return null;
  const [hh, mm] = r.callTime.split(":").map(Number);
  // Work in "Brisbane wall clock" by shifting UTC
  const local = new Date(now.getTime() + OFFSET_MS);
  const atTime = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d, hh, mm) - OFFSET_MS);

  if (r.callCadence === "monthly") {
    for (let add = 0; add < 3; add++) {
      const y = local.getUTCFullYear();
      const m = local.getUTCMonth() + add;
      const first = new Date(Date.UTC(y, m, 1));
      const day = 1 + ((r.callWeekday - first.getUTCDay() + 7) % 7); // first such weekday of the month
      const cand = atTime(first.getUTCFullYear(), first.getUTCMonth(), day);
      if (cand > now) return cand;
    }
    return null;
  }

  for (let add = 0; add < 8; add++) {
    const d = new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() + add));
    if (d.getUTCDay() !== r.callWeekday) continue;
    const cand = atTime(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
    if (cand > now) return cand;
  }
  return null;
}
