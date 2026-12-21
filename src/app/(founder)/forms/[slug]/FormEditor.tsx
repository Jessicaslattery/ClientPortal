"use client";

import { useState, useTransition } from "react";
import { saveFormWordingAction } from "../../settings/actions";

type Item = { text: string; kind: string };
type Group = { title: string; items: Item[] };

const KIND: Record<string, string> = {
  label: "Question",
  placeholder: "Example text in the box",
  hint: "Hint",
  description: "Section intro",
};

export function FormEditor({ groups, initial }: { groups: Group[]; initial: Record<string, string> }) {
  const [vals, setVals] = useState<Record<string, string>>(initial);
  const [q, setQ] = useState("");
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState("");

  const edits: Record<string, string> = {};
  for (const g of groups) {
    for (const i of g.items) edits[i.text] = vals[i.text] ?? "";
    edits[g.title] = vals[g.title] ?? "";
  }
  const match = (t: string) => !q || t.toLowerCase().includes(q.toLowerCase()) || (vals[t] ?? "").toLowerCase().includes(q.toLowerCase());

  return (
    <div className="space-y-6">
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search this form…"
        className="w-full px-4 py-2.5 text-sm border border-[#EDEBE6] rounded-xl bg-transparent focus:outline-none focus:border-[#8C735A]"
      />
      {groups.map((g) => {
        const items = g.items.filter((i) => match(i.text));
        if (items.length === 0 && !match(g.title)) return null;
        return (
          <section key={g.title} className="rounded-2xl border border-[#EDEBE6] p-5 space-y-4">
            <div>
              <p className="text-[10px] tracking-[0.15em] uppercase text-[#7a7268] mb-1">Section title</p>
              <input
                value={vals[g.title] ?? ""}
                onChange={(e) => { setMsg(""); setVals((v) => ({ ...v, [g.title]: e.target.value })); }}
                placeholder={g.title}
                className="w-full px-3 py-2 text-sm font-medium border border-[#EDEBE6] rounded-lg bg-transparent text-[#1A1917] placeholder:text-[#1A1917] focus:outline-none focus:border-[#8C735A]"
              />
            </div>
            {items.map((i) => (
              <div key={i.text}>
                <p className="text-[10px] tracking-[0.12em] uppercase text-[#b0a89e] mb-1">{KIND[i.kind] ?? i.kind}</p>
                <textarea
                  rows={i.text.length > 70 ? 2 : 1}
                  value={vals[i.text] ?? ""}
                  onChange={(e) => { setMsg(""); setVals((v) => ({ ...v, [i.text]: e.target.value })); }}
                  placeholder={i.text}
                  className="w-full px-3 py-2 text-sm border border-[#EDEBE6] rounded-lg bg-transparent text-[#1A1917] placeholder:text-[#1A1917]/70 focus:outline-none focus:border-[#8C735A] resize-none"
                />
                {vals[i.text] && (
                  <button type="button" onClick={() => setVals((v) => ({ ...v, [i.text]: "" }))} className="text-[10px] text-[#8C735A] mt-0.5">
                    Reset to original
                  </button>
                )}
              </div>
            ))}
          </section>
        );
      })}
      <div className="sticky bottom-4 flex items-center gap-3 bg-white/90 backdrop-blur rounded-2xl border border-[#EDEBE6] p-3">
        <button
          type="button"
          disabled={pending}
          onClick={() => start(async () => { await saveFormWordingAction(edits); setMsg("Saved. Clients see this now."); })}
          className="px-6 py-2.5 rounded-xl bg-[#1A1917] text-[#FAFAF8] text-xs tracking-[0.12em] hover:bg-[#2C2520] disabled:opacity-50"
        >
          {pending ? "Saving…" : "Save changes"}
        </button>
        {msg && <span className="text-xs text-[#7a7268]">{msg}</span>}
        <span className="ml-auto text-[11px] text-[#b0a89e]">Greyed text is the original wording. Leave a box empty to keep it.</span>
      </div>
    </div>
  );
}
