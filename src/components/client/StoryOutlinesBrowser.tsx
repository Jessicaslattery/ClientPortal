"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updatePostDetails } from "@/app/(client)/content-calendar/actions";

export type StoryRow = { id: string; month: string; date: string; topic: string; details: string; posted: boolean };

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const label = (m: string) => { const [y, mm] = m.split("-").map(Number); return `${MONTHS[mm - 1]} ${y}`; };

// Month picker, calendar and a drop-down outline for every story.
export function StoryOutlinesBrowser({ stories: initial, initialMonth }: { stories: StoryRow[]; initialMonth: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [edits, setEdits] = useState<Record<string, Partial<StoryRow>>>({});
  const [editing, setEditing] = useState<string | null>(null);
  const stories = useMemo(() => initial.map((s) => ({ ...s, ...(edits[s.id] ?? {}) })).map((s) => ({ ...s, month: s.date.slice(0, 7) })), [initial, edits]);
  const months = useMemo(() => [...new Set(stories.map((s) => s.month))].sort(), [stories]);
  const [month, setMonth] = useState(initialMonth);
  const [open, setOpen] = useState<string | null>(null);
  const idx = months.indexOf(month);
  const list = stories.filter((s) => s.month === month).sort((a, b) => a.date.localeCompare(b.date));
  const [y, m] = month.split("-").map(Number);
  const lead = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const byDay = new Map<number, StoryRow[]>();
  for (const s of list) { const d = Number(s.date.slice(8, 10)); byDay.set(d, [...(byDay.get(d) ?? []), s]); }

  const renderDetail = (s: StoryRow) => (
    <>
                  {editing === s.id ? (
                    <form
                      action={(fd) => {
                        const next = { date: String(fd.get("postDate")), topic: String(fd.get("topic") ?? "").trim(), details: String(fd.get("planDetails") ?? "").trim() };
                        fd.set("postId", s.id); fd.set("isStory", "true");
                        start(async () => {
                          await updatePostDetails(fd);
                          setEdits((e) => ({ ...e, [s.id]: next }));
                          setEditing(null);
                          router.refresh();
                        });
                      }}
                      className="space-y-3"
                    >
                      <div>
                        <label className="text-[10px] tracking-[0.1em] uppercase text-[#b0a89e] block mb-1">Date</label>
                        <input type="date" name="postDate" defaultValue={s.date} className="rounded-xl border border-[#EDEBE6] bg-white px-3 py-2 text-sm text-[#1A1917] focus:outline-none focus:border-[#C8B89A]" />
                      </div>
                      <div>
                        <label className="text-[10px] tracking-[0.1em] uppercase text-[#b0a89e] block mb-1">Topic</label>
                        <input name="topic" defaultValue={s.topic} className="w-full rounded-xl border border-[#EDEBE6] bg-white px-3 py-2 text-sm text-[#1A1917] focus:outline-none focus:border-[#C8B89A]" />
                      </div>
                      <div>
                        <label className="text-[10px] tracking-[0.1em] uppercase text-[#b0a89e] block mb-1">Outline</label>
                        <textarea name="planDetails" rows={10} defaultValue={s.details} className="w-full rounded-xl border border-[#EDEBE6] bg-white px-3 py-2 text-sm text-[#1A1917] leading-6 focus:outline-none focus:border-[#C8B89A]" />
                      </div>
                      <div className="flex gap-2">
                        <button disabled={pending} className="px-5 py-2 rounded-full bg-[#1A1917] text-[#FAFAF8] text-[10px] tracking-[0.12em] uppercase disabled:opacity-50">{pending ? "Saving..." : "Save"}</button>
                        <button type="button" onClick={() => setEditing(null)} className="px-5 py-2 rounded-full border border-[#EDEBE6] text-[#7a7268] text-[10px] tracking-[0.12em] uppercase">Cancel</button>
                      </div>
                    </form>
                  ) : (
                    <>
                      {s.details
                        ? <p className="text-sm text-[#5C5550] whitespace-pre-wrap leading-6">{s.details}</p>
                        : <p className="text-sm text-[#b0a89e]">No outline added for this story yet.</p>}
                      <button onClick={() => setEditing(s.id)} className="mt-3 px-4 py-1.5 rounded-full border border-[#EDEBE6] text-[#7a7268] hover:border-[#1A1917] hover:text-[#1A1917] text-[10px] tracking-[0.12em] uppercase">Edit story</button>
                    </>
                  )}
    </>
  );

  const [modalId, setModalId] = useState<string | null>(null);
  function pick(s: StoryRow) {
    setModalId(s.id);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button disabled={idx <= 0} onClick={() => { setMonth(months[idx - 1]); setOpen(null); }} className="h-9 w-9 rounded-full border border-[#EDEBE6] text-[#1A1917] disabled:opacity-30">&larr;</button>
        <select value={month} onChange={(e) => { setMonth(e.target.value); setOpen(null); }} className="rounded-full border border-[#EDEBE6] bg-white px-4 py-2 text-sm text-[#1A1917]">
          {months.map((mo) => <option key={mo} value={mo}>{label(mo)}</option>)}
        </select>
        <button disabled={idx >= months.length - 1} onClick={() => { setMonth(months[idx + 1]); setOpen(null); }} className="h-9 w-9 rounded-full border border-[#EDEBE6] text-[#1A1917] disabled:opacity-30">&rarr;</button>
        <p className="text-xs text-[#7a7268]">{list.length} {list.length === 1 ? "story" : "stories"}</p>
      </div>

      <div className="rounded-3xl border border-[#E8E2D9] overflow-x-auto bg-white">
        <div className="min-w-[760px]">
          <div className="grid grid-cols-7 border-b border-[#E8E2D9]">
            {DAYS.map((d) => <div key={d} className="py-2 text-center text-[10px] tracking-[0.1em] uppercase text-[#8C8277]">{d}</div>)}
          </div>
          <div className="grid grid-cols-7">
            {Array.from({ length: lead }).map((_, i) => <div key={`e${i}`} className="min-h-[132px] border-b border-r border-[#E8E2D9] bg-[#FAFAF8]" />)}
            {Array.from({ length: count }, (_, i) => i + 1).map((d) => (
              <div key={d} className="min-h-[132px] border-b border-r border-[#E8E2D9] p-1.5">
                <div className="text-[11px] w-5 h-5 flex items-center justify-center rounded-full text-[#5C5550] mb-1">{d}</div>
                {(byDay.get(d) ?? []).map((s) => (
                  <button key={s.id} onClick={() => pick(s)} className="w-full text-left mb-1">
                    <div className={`rounded-lg border border-[#EDEBE6] hover:border-[#C8B89A] transition-colors px-1.5 py-1 space-y-0.5 ${open === s.id ? "bg-[#F5F2ED]" : "bg-white"}`} style={{ borderLeft: "3px solid #C8B89A" }}>
                      <div className="flex items-center gap-1 text-[8px] tracking-[0.08em] uppercase text-[#8B7355]">
                        <span>Story</span>
                        {s.posted && <span className="ml-auto text-[#2D6A4F] normal-case tracking-normal">Posted</span>}
                      </div>
                      <p className="text-[10px] leading-snug text-[#1A1917] line-clamp-3 break-words">{s.topic || "Story"}</p>
                    </div>
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-2">
        {list.length === 0 && <p className="text-sm text-[#b0a89e]">No stories planned this month.</p>}
        {list.map((s) => {
          const dt = new Date(`${s.date}T12:00:00Z`);
          const isOpen = open === s.id;
          return (
            <div key={s.id} id={`story-${s.id}`} className="rounded-2xl border border-[#EDEBE6] bg-white overflow-hidden scroll-mt-6">
              <button onClick={() => setOpen(isOpen ? null : s.id)} className="w-full flex items-center gap-4 px-5 py-4 text-left">
                <div className="w-12 shrink-0 text-center">
                  <p className="text-[10px] uppercase text-[#b0a89e]">{DAYS[dt.getUTCDay()]}</p>
                  <p className="text-lg font-[300] text-[#1A1917] leading-none">{dt.getUTCDate()}</p>
                </div>
                <p className="flex-1 text-sm text-[#1A1917]">{s.topic || "Story"}</p>
                {s.posted && <span className="text-[10px] text-[#2D6A4F]">Posted</span>}
                <span className={`text-[#b0a89e] text-xs transition-transform ${isOpen ? "rotate-180" : ""}`}>&#9662;</span>
              </button>
              {isOpen && (
                <div className="px-5 pb-5 pl-[84px] -mt-1">
                  {renderDetail(s)}
                </div>
              )}
            </div>
          );
        })}
      </div>
      {modalId && stories.find((x) => x.id === modalId) && (() => {
        const s = stories.find((x) => x.id === modalId)!;
        const close = () => { setModalId(null); setEditing(null); };
        return (
          <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={close}>
            <div className="relative w-full max-w-xl max-h-[85vh] overflow-y-auto rounded-3xl border border-[#EDEBE6] bg-white p-6" style={{ boxShadow: "0 18px 50px rgba(26,25,23,0.25)" }} onClick={(e) => e.stopPropagation()}>
              <div className="flex items-start justify-between gap-4 mb-3">
                <div>
                  <p className="text-[10px] tracking-[0.1em] uppercase text-[#b0a89e]">{new Date(`${s.date}T12:00:00Z`).toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" })}</p>
                  <p className="text-base text-[#1A1917] mt-1">{s.topic || "Story"}</p>
                </div>
                <button onClick={close} aria-label="Close" className="text-[#b0a89e] hover:text-[#1A1917] text-xl leading-none">&times;</button>
              </div>
              {renderDetail(s)}
            </div>
          </div>
        );
      })()}
    </div>
  );
}
