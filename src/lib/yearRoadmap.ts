export type QuarterItem = { id: string; text: string; done: boolean };
export type Quarter = { q: 1 | 2 | 3 | 4; theme: string; items: QuarterItem[] };

export function emptyQuarters(): Quarter[] {
  return ([1, 2, 3, 4] as const).map((q) => ({ q, theme: "", items: [] }));
}

export function parseQuarters(json: string | null | undefined): Quarter[] {
  const base = emptyQuarters();
  try {
    const arr = JSON.parse(json ?? "[]") as Partial<Quarter>[];
    for (const row of arr) {
      const i = base.findIndex((b) => b.q === row.q);
      if (i >= 0) {
        base[i] = {
          q: base[i].q,
          theme: String(row.theme ?? "").slice(0, 500),
          items: (row.items ?? []).slice(0, 60).map((it, n) => ({ id: String(it.id ?? `i${n}`), text: String(it.text ?? "").slice(0, 500), done: !!it.done })),
        };
      }
    }
  } catch {}
  return base;
}
