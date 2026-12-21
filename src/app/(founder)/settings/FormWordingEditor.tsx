"use client";

import { useState, useTransition } from "react";
import { saveLabelsAction } from "./actions";

export function FormWordingEditor({ forms, initial }: { forms: Record<string, string[]>; initial: Record<string, string> }) {
  const [vals, setVals] = useState<Record<string, string>>(initial);
  const [open, setOpen] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [saved, setSaved] = useState(false);

  return (
    <div className="space-y-3">
      {Object.entries(forms).map(([name, strings]) => (
        <div key={name} className="border border-[#EDEBE6] rounded-xl">
          <button
            type="button"
            onClick={() => setOpen(open === name ? null : name)}
            className="w-full flex items-center justify-between px-4 py-3 text-sm text-[#1A1917]"
          >
            <span>{name}</span>
            <span className="text-xs text-[#7a7268]">{strings.length} items {open === name ? "−" : "+"}</span>
          </button>
          {open === name && (
            <div className="px-4 pb-4 space-y-3 border-t border-[#EDEBE6] pt-3">
              {strings.map((s) => (
                <div key={s}>
                  <p className="text-[11px] text-[#7a7268] mb-1">{s}</p>
                  <input
                    value={vals[s] ?? ""}
                    onChange={(e) => {
                      setSaved(false);
                      setVals((v) => ({ ...v, [s]: e.target.value }));
                    }}
                    placeholder="Leave blank to keep as is"
                    className="w-full px-3 py-2 text-sm border border-[#EDEBE6] rounded-lg bg-transparent text-[#1A1917] focus:outline-none focus:border-[#8C735A]"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
      <button
        type="button"
        disabled={pending}
        onClick={() => start(async () => { await saveLabelsAction(vals); setSaved(true); })}
        className="px-6 py-3 rounded-2xl bg-[#1A1917] text-[#FAFAF8] text-xs tracking-[0.12em] hover:bg-[#2C2520] transition-colors disabled:opacity-50"
      >
        {pending ? "Saving…" : "Save form wording"}
      </button>
      {saved && <span className="ml-3 text-xs text-[#7a7268]">Saved</span>}
    </div>
  );
}
