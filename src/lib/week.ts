// Start of the current week (Monday 00:00 in Brisbane, UTC+10, no daylight saving), as a Date.
export function currentWeekStart(now = new Date()): Date {
  const BRIS = 10 * 60 * 60 * 1000;
  const local = new Date(now.getTime() + BRIS); // shift so UTC getters read Brisbane time
  const dow = (local.getUTCDay() + 6) % 7; // Monday = 0
  local.setUTCHours(0, 0, 0, 0);
  local.setUTCDate(local.getUTCDate() - dow);
  return new Date(local.getTime() - BRIS);
}
