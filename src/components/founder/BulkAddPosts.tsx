"use client";

import { useState, useTransition } from "react";
import { founderBulkAddPostsAction, type BulkRow } from "@/app/(founder)/clients/[id]/content-calendar/actions";
import { POST_TYPES, POST_TYPE_LABELS, FUNNEL_STAGES, FUNNEL_LABELS } from "@/lib/contentPostOptions";

const KINDS = [...POST_TYPES, "story"] as const;
const KIND_LABELS: Record<string, string> = { ...POST_TYPE_LABELS, story: "Story" };

function blankRow(postDate: string, prev?: BulkRow): BulkRow {
  return {
    postDate,
    kind: prev?.kind ?? "reel",
    funnel: prev?.funnel ?? "top",
    topic: "",
    hook: "",
    hookType: prev?.hookType ?? "visual",
    inspirationLink: "",
    planDetails: "",
    pillarTag: prev?.pillarTag ?? "",
  };
}

function getDayLabel(dateKey: string): string {
  if (!dateKey) return "";
  const d = new Date(`${dateKey}T00:00:00Z`);
  return d.toLocaleDateString("en-AU", { weekday: "short" });
}


const cellInput = "w-full bg-transparent text-xs text-[#1A1917] placeholder:text-[#c8c0b8] focus:outline-none py-1 border-0";

const KIND_COLORS: Record<string, string> = {
  reel: "bg-[#2D4A3E] text-white",
  carousel: "bg-[#3D3A35] text-white",
  static: "bg-[#4A3D2E] text-white",
  story: "bg-[#2E3D4A] text-white",
  default: "bg-[#1A1917] text-white",
};

const FUNNEL_COLORS: Record<string, string> = {
  top: "bg-[#2D4A3E] text-white",
  mid: "bg-[#4A3D2E] text-white",
  bottom: "bg-[#3D2E4A] text-white",
  default: "bg-[#3D3A35] text-white",
};

export function BulkAddPosts({ clientProfileId, month, onDone }: { clientProfileId: string; month: string; onDone: () => void }) {
  const [year, m] = month.split("-").map(Number);
  const defaultStart = `${month}-01`;

  const [mode, setMode] = useState<"posts" | "stories">("posts");
  const [rows, setRows] = useState<BulkRow[]>(() => [blankRow(defaultStart)]);
  const [rowErrors, setRowErrors] = useState<Record<number, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function update(i: number, patch: Partial<BulkRow>) {
    setRows((rs) => rs.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));
    setRowErrors((e) => {
      if (!(i in e)) return e;
      const { [i]: _drop, ...rest } = e;
      return rest;
    });
  }

  function addRow() {
    setRows((rs) => {
      const prev = rs[rs.length - 1];
      const nextDate = prev?.postDate
        ? (() => {
            const d = new Date(`${prev.postDate}T00:00:00Z`);
            d.setDate(d.getDate() + 1);
            return d.toISOString().slice(0, 10);
          })()
        : defaultStart;
      const row = blankRow(nextDate, prev);
      if (mode === "stories") row.kind = "story";
      return [...rs, row];
    });
  }

  function removeRow(i: number) {
    setRows((rs) => (rs.length === 1 ? rs : rs.filter((_, idx) => idx !== i)));
    setRowErrors({});
  }

  function save() {
    setError(null);
    setSuccess(null);
    startTransition(async () => {
      try {
        const res = await founderBulkAddPostsAction(clientProfileId, rows);
        if (res.created) {
          setSuccess(`Added ${res.created} post${res.created === 1 ? "" : "s"}. Use the month arrows to check each month.`);
          setRows([blankRow(defaultStart)]);
          setRowErrors({});
        } else {
          setError(res.error ?? "Something went wrong: nothing was saved.");
          setRowErrors(res.rowErrors ?? {});
        }
      } catch {
        setError("Couldn't reach the server. Your rows are still here — try again.");
      }
    });
  }

  return (
    <div className="rounded-2xl border border-[#C8B89A] bg-[#FDFCFA] overflow-hidden">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 px-5 pt-5 pb-4">
        <div className="flex items-center gap-4">
          <div>
            <p className="text-sm text-[#1A1917]">Bulk add</p>
            <p className="text-xs text-[#b0a89e] mt-0.5">Nothing saves until you press Save all.</p>
          </div>
          {/* Posts / Stories toggle */}
          <div className="flex rounded-lg border border-[#EDEBE6] overflow-hidden text-xs">
            <button
              type="button"
              onClick={() => { setMode("posts"); setRows([blankRow(defaultStart)]); setRowErrors({}); }}
              className={`px-4 py-1.5 transition-colors ${mode === "posts" ? "bg-[#1A1917] text-[#FAFAF8]" : "text-[#7a7268] hover:bg-[#F5F3EF]"}`}
            >
              Posts
            </button>
            <button
              type="button"
              onClick={() => { setMode("stories"); setRows([{ ...blankRow(defaultStart), kind: "story" }]); setRowErrors({}); }}
              className={`px-4 py-1.5 transition-colors border-l border-[#EDEBE6] ${mode === "stories" ? "bg-[#1A1917] text-[#FAFAF8]" : "text-[#7a7268] hover:bg-[#F5F3EF]"}`}
            >
              Stories
            </button>
          </div>
        </div>
        <button type="button" onClick={onDone} className="text-[#b0a89e] hover:text-[#1A1917] text-lg leading-none flex-shrink-0">×</button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto mx-5 mb-4 rounded-xl border border-[#EDEBE6] bg-white">
        <table className="w-full text-xs border-collapse" style={{ minWidth: mode === "stories" ? "480px" : "860px" }}>
          <thead>
            <tr className="border-b border-[#EDEBE6] bg-[#F9F7F4]">
              <th className="text-left px-4 py-3 text-[9px] tracking-[0.14em] text-[#b0a89e] font-normal w-[80px]">DATE</th>
              {mode === "posts" && <>
                <th className="text-left px-4 py-3 text-[9px] tracking-[0.14em] text-[#b0a89e] font-normal w-[90px]">TYPE</th>
                <th className="text-left px-4 py-3 text-[9px] tracking-[0.14em] text-[#b0a89e] font-normal">TOPIC</th>
                <th className="text-left px-4 py-3 text-[9px] tracking-[0.14em] text-[#b0a89e] font-normal">HOOK</th>
                <th className="text-left px-4 py-3 text-[9px] tracking-[0.14em] text-[#b0a89e] font-normal w-[110px]">INSPO</th>
                <th className="text-left px-4 py-3 text-[9px] tracking-[0.14em] text-[#b0a89e] font-normal w-[80px]">FUNNEL</th>
              </>}
              {mode === "stories" && (
                <th className="text-left px-4 py-3 text-[9px] tracking-[0.14em] text-[#b0a89e] font-normal">STORY OUTLINE</th>
              )}
              <th className="w-8"></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => {
              const hasErr = !!rowErrors[i];
              const kindColor = KIND_COLORS[r.kind] ?? KIND_COLORS.default;
              const funnelColor = FUNNEL_COLORS[r.funnel] ?? FUNNEL_COLORS.default;
              return (
                <tr
                  key={i}
                  className={`border-b border-[#EDEBE6] last:border-b-0 group ${hasErr ? "bg-[#FEF2F2]" : "hover:bg-[#FDFCFA]"} transition-colors`}
                >
                  {/* Date */}
                  <td className="px-4 py-3.5 align-middle">
                    <div className="flex flex-col gap-0.5">
                      {r.postDate && <span className="text-[9px] text-[#8C735A] font-medium">{getDayLabel(r.postDate)}</span>}
                      <input
                        type="date"
                        value={r.postDate}
                        onChange={(e) => update(i, { postDate: e.target.value })}
                        className="bg-transparent text-[11px] text-[#1A1917] focus:outline-none border-0 w-full cursor-pointer"
                      />
                    </div>
                  </td>

                  {mode === "posts" && <>
                    {/* Type pill */}
                    <td className="px-4 py-3.5 align-middle">
                      <div className="relative inline-block">
                        <select
                          value={r.kind}
                          onChange={(e) => update(i, { kind: e.target.value })}
                          className={`${kindColor} rounded-full text-[10px] tracking-[0.06em] pl-3 pr-6 py-1 cursor-pointer border-0 focus:outline-none appearance-none font-medium`}
                        >
                          {POST_TYPES.map((k) => <option key={k} value={k}>{KIND_LABELS[k]}</option>)}
                        </select>
                        <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[8px] opacity-70">▾</span>
                      </div>
                    </td>
                    {/* Topic */}
                    <td className="px-4 py-3.5 align-middle">
                      <input value={r.topic} onChange={(e) => update(i, { topic: e.target.value })} placeholder="Add topic…" className={cellInput} />
                      {hasErr && <span className="text-[10px] text-[#9B2335] block mt-0.5">{rowErrors[i]}</span>}
                    </td>
                    {/* Hook */}
                    <td className="px-4 py-3.5 align-middle border-l border-[#EDEBE6]">
                      <input value={r.hook} onChange={(e) => update(i, { hook: e.target.value })} placeholder="Add hook…" className={cellInput} />
                    </td>
                    {/* Inspo */}
                    <td className="px-4 py-3.5 align-middle border-l border-[#EDEBE6]">
                      <input value={r.inspirationLink} onChange={(e) => update(i, { inspirationLink: e.target.value })} placeholder="Paste link…" className={`${cellInput} truncate`} />
                    </td>
                    {/* Funnel pill */}
                    <td className="px-4 py-3.5 align-middle border-l border-[#EDEBE6]">
                      <div className="relative inline-block">
                        <select
                          value={r.funnel}
                          onChange={(e) => update(i, { funnel: e.target.value })}
                          className={`${funnelColor} rounded-full text-[10px] tracking-[0.06em] pl-3 pr-6 py-1 cursor-pointer border-0 focus:outline-none appearance-none font-medium`}
                        >
                          {FUNNEL_STAGES.map((f) => <option key={f} value={f}>{FUNNEL_LABELS[f]}</option>)}
                        </select>
                        <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[8px] opacity-70">▾</span>
                      </div>
                    </td>
                  </>}

                  {mode === "stories" && (
                    <td className="px-4 py-3.5 align-top border-l border-[#EDEBE6]">
                      <textarea
                        value={r.planDetails}
                        onChange={(e) => update(i, { planDetails: e.target.value })}
                        placeholder="Story outline…"
                        rows={4}
                        className={`${cellInput} resize-none`}
                      />
                      {hasErr && <span className="text-[10px] text-[#9B2335] block mt-0.5">{rowErrors[i]}</span>}
                    </td>
                  )}

                  {/* Remove */}
                  <td className="px-2 py-3.5 align-middle">
                    <button type="button" onClick={() => removeRow(i)} disabled={rows.length === 1}
                      className="text-[#c8c0b8] hover:text-[#9B2335] leading-none disabled:opacity-20 transition-colors opacity-0 group-hover:opacity-100" title="Remove row">×</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="px-5 pb-5 space-y-3">
        {error && <p className="text-xs text-[#9B2335]">{error}</p>}
        {success && <p className="text-xs text-[#2D6A4F]">{success}</p>}

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={addRow}
            className="px-4 py-2 rounded-xl border border-[#EDEBE6] text-xs text-[#7a7268] hover:border-[#C8B89A] transition-colors"
          >
            + Add row
          </button>
          <button
            type="button"
            onClick={save}
            disabled={pending}
            className="px-5 py-2 rounded-xl bg-[#1A1917] text-[#FAFAF8] text-xs tracking-[0.1em] disabled:opacity-50 hover:bg-[#2C2520] transition-colors"
          >
            {pending ? "Saving…" : `Save all (${rows.length})`}
          </button>
          <span className="text-[11px] text-[#b0a89e]">{rows.length} row{rows.length === 1 ? "" : "s"}</span>
        </div>
      </div>
    </div>
  );
}
