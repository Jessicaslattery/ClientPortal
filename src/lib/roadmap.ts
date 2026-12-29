export type RoadmapWeek = { week: number; acquireFocus: string; retainFocus: string; scaleFocus: string; priority: string; milestone: string };
export type RoadmapPayload = { title?: string; startDate?: string; months: string[]; weeks: RoadmapWeek[] };

export const QUARTER_COLORS = ["#C8B89A", "#9B7DB8", "#2D6A4F", "#8C735A"];

export function parseRoadmap(r: { weeksJson: string; monthsJson?: string | null; phase1Focus?: string | null; phase2Focus?: string | null; phase3Focus?: string | null } | null): { months: string[]; weeks: RoadmapWeek[] } {
  let raw: Partial<RoadmapWeek & { focus: string }>[] = [];
  try { const j = JSON.parse(r?.weeksJson ?? "[]"); if (Array.isArray(j)) raw = j.filter((x) => x && typeof x === "object"); } catch {}
  const weeks: RoadmapWeek[] = [];
  for (let w = 1; w <= 48; w++) {
    const x = raw.find((y) => y.week === w) ?? {};
    weeks.push({
      week: w,
      acquireFocus: x.acquireFocus ?? x.focus ?? "",
      retainFocus: x.retainFocus ?? "",
      scaleFocus: x.scaleFocus ?? "",
      priority: x.priority ?? "",
      milestone: x.milestone ?? "",
    });
  }
  let months: string[] = [];
  try { const j = JSON.parse(r?.monthsJson ?? "[]"); if (Array.isArray(j)) months = j; } catch {}
  const legacy = [r?.phase1Focus, r?.phase2Focus, r?.phase3Focus];
  const out: string[] = [];
  for (let i = 0; i < 12; i++) out.push(String(months[i] ?? (i < 3 ? legacy[i] ?? "" : "")).slice(0, 1000));
  return { months: out, weeks };
}

export function cleanPayload(p: RoadmapPayload): { months: string[]; weeks: RoadmapWeek[] } {
  const t = (s: unknown) => String(s ?? "").trim().slice(0, 1000);
  const months = Array.from({ length: 12 }, (_, i) => t(p.months?.[i]));
  const weeks = Array.from({ length: 48 }, (_, i) => {
    const w = p.weeks?.find((x) => x.week === i + 1);
    return { week: i + 1, acquireFocus: t(w?.acquireFocus), retainFocus: t(w?.retainFocus), scaleFocus: t(w?.scaleFocus), priority: t(w?.priority), milestone: t(w?.milestone) };
  });
  return { months, weeks };
}
