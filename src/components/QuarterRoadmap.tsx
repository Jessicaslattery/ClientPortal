"use client";

import { useState, useTransition } from "react";
import type { Quarter } from "@/lib/yearRoadmap";

const COLORS = ["#C8B89A", "#9B7DB8", "#2D6A4F", "#8C735A"];

// The same editor is used by the founder and the client. `onSave` is a server action passed in by the page.
export function QuarterRoadmap({ initial, year, onSave }: { initial: Quarter[]; year: number; onSave: (quarters: Quarter[]) => Promise<void> }) {
  const [qs, setQs] = useState<Quarter[]>(initial);
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState("");

  const update = (q: number, fn: (x: Quarter) => Quarter) => {
    setMsg("");
    setQs((cur) => cur.map((x) => (x.q === q ? fn(x) : x)));
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {qs.map((x, i) => (
          <div key={x.q} className="rounded-2xl border border-[#EDEBE6] bg-white p-5 space-y-3" style={{ borderTop: `3px solid ${COLORS[i]}` }}>
            <div className="flex items-baseline justify-between">
              <h3 className="text-xl font-[300] text-[#1A1917]">Q{x.q}</h3>
              <span className="text-[10px] tracking-[0.12em] uppercase text-[#b0a89e]">
                {["Jan to Mar", "Apr to Jun", "Jul to Sep", "Oct to Dec"][i]} {year}
              </span>
            </div>
            <textarea
              value={x.theme}
              onChange={(e) => update(x.q, (c) => ({ ...c, theme: e.target.value }))}
              rows={2}
              placeholder="Main goal or theme for this quarter"
              className="w-full rounded-xl border border-[#EDEBE6] bg-[#FAFAF8] px-3 py-2 text-sm text-[#1A1917] placeholder:text-[#b0a89e] resize-none"
            />
            <div className="space-y-2">
              {x.items.map((it) => (
                <div key={it.id} className="flex items-start gap-2">
                  <input
                    type="checkbox"
                    checked={it.done}
                    onChange={(e) => update(x.q, (c) => ({ ...c, items: c.items.map((y) => (y.id === it.id ? { ...y, done: e.target.checked } : y)) }))}
                    className="mt-1.5 accent-[#2D6A4F]"
                  />
                  <input
                    value={it.text}
                    onChange={(e) => update(x.q, (c) => ({ ...c, items: c.items.map((y) => (y.id === it.id ? { ...y, text: e.target.value } : y)) }))}
                    className={`flex-1 rounded-lg border border-transparent hover:border-[#EDEBE6] bg-transparent px-2 py-1 text-sm ${it.done ? "line-through text-[#b0a89e]" : "text-[#1A1917]"}`}
                  />
                  <button type="button" onClick={() => update(x.q, (c) => ({ ...c, items: c.items.filter((y) => y.id !== it.id) }))} className="text-[#b0a89e] hover:text-[#9B2335] text-xs pt-1.5">Remove</button>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => update(x.q, (c) => ({ ...c, items: [...c.items, { id: `n${Date.now()}${Math.floor(Math.random() * 1000)}`, text: "", done: false }] }))}
              className="text-[11px] tracking-[0.08em] uppercase text-[#8C735A] hover:text-[#1A1917]"
            >
              + Add a milestone
            </button>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={pending}
          onClick={() => start(async () => { await onSave(qs.map((q) => ({ ...q, items: q.items.filter((i) => i.text.trim()) }))); setMsg("Saved"); })}
          className="px-5 py-2.5 rounded-xl bg-[#1A1917] text-[#FAFAF8] text-xs tracking-[0.12em] disabled:opacity-50"
        >
          {pending ? "Saving..." : "Save roadmap"}
        </button>
        {msg && <span className="text-xs text-[#7a7268]">{msg}</span>}
      </div>
    </div>
  );
}
