"use client";

import { useState, useTransition } from "react";
import { saveIntakeExtraQuestionsAction } from "../../settings/actions";

type Q = { id: string; label: string; long: boolean };

export function ExtraQuestionsEditor({ initial }: { initial: Q[] }) {
  const [list, setList] = useState<Q[]>(initial);
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState("");

  function update(i: number, patch: Partial<Q>) {
    setList((l) => l.map((q, idx) => (idx === i ? { ...q, ...patch } : q)));
  }

  return (
    <div className="rounded-2xl border border-[#EDEBE6] p-5 space-y-4">
      <div>
        <h2 className="text-sm font-medium text-[#1A1917]">Your own extra questions</h2>
        <p className="text-xs text-[#7a7268] mt-1">These appear at the end of the last section of the intake form. Answers show on the client's Onboarding tab.</p>
      </div>
      {list.map((q, i) => (
        <div key={q.id} className="flex flex-wrap items-center gap-2">
          <input
            value={q.label}
            onChange={(e) => update(i, { label: e.target.value })}
            placeholder="Your question"
            className="flex-1 min-w-[200px] rounded-xl border border-[#EDEBE6] px-3 py-2 text-sm"
          />
          <select
            value={q.long ? "long" : "short"}
            onChange={(e) => update(i, { long: e.target.value === "long" })}
            className="rounded-xl border border-[#EDEBE6] px-3 py-2 text-sm"
          >
            <option value="short">Short answer</option>
            <option value="long">Long answer</option>
          </select>
          <button type="button" onClick={() => setList((l) => l.filter((_, idx) => idx !== i))} className="text-xs text-[#7a7268] hover:text-red-600">Remove</button>
        </div>
      ))}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setList((l) => [...l, { id: `q${Date.now()}${l.length}`, label: "", long: false }])}
          className="rounded-xl border border-[#EDEBE6] px-3 py-2 text-xs"
        >
          + Add question
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => start(async () => {
            const r = await saveIntakeExtraQuestionsAction(list);
            setMsg(r.error ?? "Saved");
          })}
          className="rounded-xl bg-[#1A1917] text-white px-4 py-2 text-xs disabled:opacity-50"
        >
          {pending ? "Saving..." : "Save questions"}
        </button>
        {msg && <span className="text-xs text-[#7a7268]">{msg}</span>}
      </div>
    </div>
  );
}
