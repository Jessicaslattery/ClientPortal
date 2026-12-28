// Number-based goals: percent is worked out from where they started, where they are and the target.
export function computePercent(start: number | null, current: number | null, target: number | null): number | null {
  if (target === null || current === null) return null;
  const s = start ?? 0;
  if (target === s) return current >= target ? 100 : 0;
  const p = ((current - s) / (target - s)) * 100;
  return Math.max(0, Math.min(100, Math.round(p)));
}

const UNIT_BEFORE = ["$", "A$", "£", "€"];

export function fmtValue(v: number | null | undefined, unit: string | null | undefined): string {
  if (v === null || v === undefined) return "-";
  const n = Number.isInteger(v) ? v.toLocaleString("en-AU") : v.toLocaleString("en-AU", { maximumFractionDigits: 2 });
  const u = (unit ?? "").trim();
  if (!u) return n;
  return UNIT_BEFORE.includes(u) ? `${u}${n}` : `${n} ${u}`;
}

export const numOrNull = (v: FormDataEntryValue | null): number | null => {
  const s = String(v ?? "").replace(/[$,\s]/g, "");
  if (s === "") return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
};
