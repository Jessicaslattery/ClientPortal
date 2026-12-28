"use client";

import { useState, useTransition } from "react";
import { QUARTER_COLORS, type RoadmapPayload, type RoadmapWeek } from "@/lib/roadmap";

const fmt = (d: Date) => d.toLocaleDateString("en-AU", { day: "numeric", month: "short" });
const area = "w-full rounded-xl border border-[#EDEBE6] bg-[#F5F2ED] px-3 py-2 text-xs text-[#1A1917] placeholder:text-[#b0a89e] focus:outline-none focus:border-[#C8B89A] resize-none";

// Shared by founder and client. Q1 to Q4 open up into months, then weeks.
export function RoadmapQuarters({
  initialMonths, initialWeeks, startDate, title, editMeta = false, onSave,
}: {
  initialMonths: string[]; initialWeeks: RoadmapWeek[]; startDate: string; title: string; editMeta?: boolean;
  onSave: (p: RoadmapPayload) => Promise<void>;
}) {
  const [months, setMonths] = useState(initialMonths);
  const [weeks, setWeeks] = useState(initialWeeks);
  const [t, setT] = useState(title);
  const [sd, setSd] = useState(startDate);
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState("");

  const setWeek = (n: number, k: keyof RoadmapWeek, v: string) => { setMsg(""); setWeeks((c) => c.map((w) => (w.week === n ? { ...w, [k]: v } : w))); };
  const base = new Date(sd || Date.now());

  return (
    <div className="space-y-5">
      {editMeta && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl border border-[#EDEBE6] p-5">
          <div><label className="text-[10px] tracking-[0.12em] text-[#b0a89e] mb-1.5 block">Roadmap title</label>
            <input value={t} onChange={(e) => setT(e.target.value)} className="w-full rounded-xl border border-[#EDEBE6] bg-[#F5F2ED] px-3 py-2 text-sm" /></div>
          <div><label className="text-[10px] tracking-[0.12em] text-[#b0a89e] mb-1.5 block">Start date</label>
            <input type="date" value={sd} onChange={(e) => setSd(e.target.value)} className="w-full rounded-xl border border-[#EDEBE6] bg-[#F5F2ED] px-3 py-2 text-sm" /></div>
        </div>
      )}

      {[0, 1, 2, 3].map((q) => {
        const color = QUARTER_COLORS[q];
        const filled = weeks.slice(q * 12, q * 12 + 12).filter((w) => w.acquireFocus || w.retainFocus || w.scaleFocus || w.priority || w.milestone).length;
        return (
          <details key={q} className="group rounded-2xl border border-[#EDEBE6] bg-white" style={{ borderLeft: `4px solid ${color}` }}>
            <summary className="flex items-center justify-between px-6 py-5 cursor-pointer list-none">
              <div className="flex items-baseline gap-3">
                <span className="text-2xl font-[300]" style={{ color }}>Q{q + 1}</span>
                <span className="text-xs text-[#b0a89e]">Months {q * 3 + 1} to {q * 3 + 3}, weeks {q * 12 + 1} to {q * 12 + 12}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-[11px] text-[#7a7268]">{filled}/12 weeks planned</span>
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.2" className="text-[#b0a89e] group-open:rotate-180 transition-transform"><path d="M2 3.5l3 3 3-3" /></svg>
              </div>
            </summary>
            <div className="border-t border-[#EDEBE6] p-5 space-y-8">
              {[0, 1, 2].map((m) => {
                const mi = q * 3 + m;
                return (
                  <div key={mi} className="space-y-3">
                    <h3 className="text-[10px] tracking-[0.2em] uppercase text-[#b0a89e]">Phase {mi + 1}, Month {mi + 1}</h3>
                    <div className="rounded-2xl p-4" style={{ backgroundColor: color + "12", border: `1px solid ${color}30` }}>
                      <label className="text-[10px] tracking-[0.12em] uppercase block mb-1.5" style={{ color }}>Monthly goal</label>
                      <textarea value={months[mi]} rows={2} placeholder="What's the overarching goal for this month?"
                        onChange={(e) => { setMsg(""); setMonths((c) => c.map((x, i) => (i === mi ? e.target.value : x))); }} className={area} />
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                      {weeks.slice(mi * 4, mi * 4 + 4).map((w) => {
                        const ws = new Date(base); ws.setDate(ws.getDate() + (w.week - 1) * 7);
                        const we = new Date(ws); we.setDate(we.getDate() + 6);
                        return (
                          <div key={w.week} className="rounded-2xl border border-[#EDEBE6] p-4 space-y-3">
                            <div className="flex items-baseline justify-between">
                              <span className="text-xl font-[300]" style={{ color }}>Week {w.week}</span>
                              <span className="text-[10px] text-[#b0a89e]">{fmt(ws)} to {fmt(we)}</span>
                            </div>
                            {([["acquireFocus", "Acquire", "Attract and convert new leads"], ["retainFocus", "Retain", "Deepen existing relationships"], ["scaleFocus", "Scale", "Systems, leverage and growth"], ["priority", "Top priority", "The #1 action item"], ["milestone", "Milestone", "What does done look like?"]] as const).map(([k, label, ph]) => (
                              <div key={k}>
                                <label className="text-[10px] tracking-[0.1em] text-[#b0a89e] mb-1 block">{label}</label>
                                <textarea value={w[k]} rows={2} placeholder={ph} onChange={(e) => setWeek(w.week, k, e.target.value)} className={area} />
                              </div>
                            ))}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </details>
        );
      })}

      <div className="flex items-center gap-3">
        <button type="button" disabled={pending}
          onClick={() => start(async () => { await onSave({ title: t, startDate: sd, months, weeks }); setMsg("Saved"); })}
          className="px-6 py-3 rounded-2xl bg-[#1A1917] text-[#FAFAF8] text-xs tracking-[0.15em] disabled:opacity-50">
          {pending ? "Saving..." : "Save roadmap"}
        </button>
        {msg && <span className="text-xs text-[#2D6A4F]">{msg}</span>}
      </div>
    </div>
  );
}
