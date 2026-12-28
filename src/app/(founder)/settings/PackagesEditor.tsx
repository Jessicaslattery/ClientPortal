"use client";

import { useState, useTransition } from "react";
import { savePackagesAction } from "./actions";
import { PACKAGE_TYPE_LABEL, type PackageDef } from "@/lib/packages";

export function PackagesEditor({ initial }: { initial: PackageDef[] }) {
  const [list, setList] = useState<PackageDef[]>(initial);
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState("");

  const set = (i: number, patch: Partial<PackageDef>) => {
    setMsg("");
    setList((l) => l.map((p, j) => (j === i ? { ...p, ...patch } : p)));
  };

  return (
    <div className="space-y-3">
      {list.map((p, i) => (
        <div key={i} className="flex flex-col sm:flex-row gap-2">
          <input
            value={p.name}
            onChange={(e) => set(i, { name: e.target.value })}
            placeholder="Package name"
            className="flex-1 px-3 py-2.5 text-sm border border-[#EDEBE6] rounded-lg bg-transparent text-[#1A1917] focus:outline-none focus:border-[#8C735A]"
          />
          <select
            value={p.type}
            onChange={(e) => set(i, { type: e.target.value as PackageDef["type"] })}
            className="px-3 py-2.5 text-sm border border-[#EDEBE6] rounded-lg bg-transparent text-[#1A1917] focus:outline-none focus:border-[#8C735A]"
          >
            {(Object.keys(PACKAGE_TYPE_LABEL) as PackageDef["type"][]).map((t) => (
              <option key={t} value={t}>{PACKAGE_TYPE_LABEL[t]}</option>
            ))}
          </select>
          {p.type === "consulting" && (
            <label className="flex items-center gap-2 text-xs text-[#7a7268] whitespace-nowrap">
              <input type="checkbox" checked={p.socials === true} onChange={(e) => set(i, { socials: e.target.checked })} className="accent-[#8C735A]" />
              Includes socials features
            </label>
          )}
          <button
            type="button"
            onClick={() => { setMsg(""); setList((l) => l.filter((_, j) => j !== i)); }}
            className="px-3 text-xs text-[#9B2335]"
          >
            Remove
          </button>
        </div>
      ))}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setList((l) => [...l, { name: "", type: "consulting" }])}
          className="text-xs text-[#8C735A]"
        >
          + Add package
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => start(async () => { const r = await savePackagesAction(list); setMsg(r.error ?? "Saved"); })}
          className="px-5 py-2.5 rounded-xl bg-[#1A1917] text-[#FAFAF8] text-xs tracking-[0.12em] disabled:opacity-50"
        >
          {pending ? "Saving…" : "Save packages"}
        </button>
        {msg && <span className="text-xs text-[#7a7268]">{msg}</span>}
      </div>
    </div>
  );
}
