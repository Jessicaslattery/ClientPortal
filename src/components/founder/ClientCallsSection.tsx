"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { scheduleCallAction, saveRecurringCallAction } from "@/app/(founder)/clients/[id]/call-actions";

type Call = {
  id: string;
  title: string;
  scheduledAt: string;
  completedAt: string | null;
  granolaUrl: string | null;
  notesUrl: string | null;
  transcript: string | null;
};

type Recurring = { weekday: number | null; time: string | null; cadence: string | null; meetUrl: string | null; bookingUrl: string | null; isSocial: boolean };

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function RecurringCallForm({ clientId, rec }: { clientId: string; rec: Recurring }) {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState("");
  const defWeekday = rec.weekday ?? (rec.isSocial ? 1 : 2);
  const defCadence = rec.cadence ?? (rec.isSocial ? "monthly" : "weekly");
  const summary =
    rec.weekday != null && rec.time
      ? `${rec.cadence === "monthly" ? "First" : "Every"} ${DAY_NAMES[rec.weekday]}${rec.cadence === "monthly" ? " of the month" : ""} at ${rec.time} (Brisbane)`
      : "Not set yet. Once the client books, enter their slot here and it shows on their home page.";
  const label = "block text-[10px] tracking-[0.08em] text-[#b0a89e] mb-1";
  const input = "w-full text-xs border border-[#EDEBE6] rounded-lg px-2 py-1.5";
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        start(async () => {
          const r = await saveRecurringCallAction(clientId, fd);
          setMsg(r.error ?? "Saved. This now shows on the client's home page.");
        });
      }}
      className="mb-5 pb-5 border-b border-[#EDEBE6] space-y-3"
    >
      <div>
        <p className="text-[10px] tracking-[0.15em] text-[#b0a89e]">Recurring call</p>
        <p className="text-sm text-[#1A1917] mt-1">{summary}</p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div>
          <label className={label}>How often</label>
          <select name="callCadence" defaultValue={defCadence} className={input}>
            <option value="weekly">Every week</option>
            <option value="monthly">First of each month</option>
          </select>
        </div>
        <div>
          <label className={label}>Day</label>
          <select name="callWeekday" defaultValue={String(defWeekday)} className={input}>
            {DAY_NAMES.map((d, i) => (
              <option key={d} value={i}>{d}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={label}>Time (Brisbane)</label>
          <input type="time" name="callTime" defaultValue={rec.time ?? ""} className={input} />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className={label}>Call booking link (client uses it to book or change their time)</label>
          <input name="callBookingUrl" defaultValue={rec.bookingUrl ?? ""} placeholder="Leave blank to use your main booking link" className={input} />
        </div>
        <div>
          <label className={label}>Google Meet link (the &quot;Join call&quot; button)</label>
          <input name="callMeetUrl" defaultValue={rec.meetUrl ?? ""} placeholder="https://meet.google.com/..." className={input} />
        </div>
      </div>
      <div className="flex items-center gap-3">
        <button disabled={pending} className="text-xs px-4 py-2 rounded-lg bg-[#1A1917] text-white disabled:opacity-50">{pending ? "Saving..." : "Save recurring call"}</button>
        {msg && <span className="text-xs text-[#7a7268]">{msg}</span>}
      </div>
    </form>
  );
}

export function ClientCallsSection({
  clientId,
  calls,
  recurring,
}: {
  clientId: string;
  calls: Call[];
  recurring?: Recurring;
}) {
  const [showForm, setShowForm] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const upcoming = calls.filter((c) => !c.completedAt && new Date(c.scheduledAt) >= new Date());
  const past = calls.filter((c) => c.completedAt || new Date(c.scheduledAt) < new Date());

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setError(null);
    startTransition(async () => {
      const result = await scheduleCallAction(clientId, fd);
      if ("error" in result && result.error) {
        setError(result.error);
      } else {
        setShowForm(false);
        (e.target as HTMLFormElement).reset();
      }
    });
  }

  return (
    <div className="rounded-2xl border border-[#EDEBE6] p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-[10px] tracking-[0.15em] text-[#b0a89e]">Calls</h3>
        <div className="flex items-center gap-3">
          <Link
            href={`/clients/${clientId}/prep`}
            className="text-[10px] tracking-[0.08em] text-[#b0a89e] hover:text-[#8C735A] transition-colors"
          >
            Session prep ↗
          </Link>
          <button
            onClick={() => setShowForm(!showForm)}
            className="text-[10px] tracking-[0.08em] text-[#8C735A] hover:opacity-70 transition-opacity"
          >
            {showForm ? "Cancel" : "+ Schedule call"}
          </button>
        </div>
      </div>

      {recurring && <RecurringCallForm clientId={clientId} rec={recurring} />}

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-4 space-y-3 pb-4 border-b border-[#EDEBE6]">
          <div>
            <label className="block text-[10px] tracking-[0.08em] text-[#b0a89e] mb-1">Title</label>
            <input
              name="title"
              type="text"
              required
              placeholder="e.g. Strategy session"
              autoFocus
              className="w-full rounded-xl border border-[#EDEBE6] text-[#1A1917] px-3 py-2 text-xs placeholder:text-[#b0a89e] focus:outline-none focus:border-[#C8B89A] transition-colors"
            />
          </div>
          <div>
            <label className="block text-[10px] tracking-[0.08em] text-[#b0a89e] mb-1">Date &amp; time</label>
            <input
              name="scheduledAt"
              type="datetime-local"
              required
              className="w-full rounded-xl border border-[#EDEBE6] text-[#1A1917] px-3 py-2 text-xs focus:outline-none focus:border-[#C8B89A] transition-colors"
            />
          </div>
          <div>
            <label className="block text-[10px] tracking-[0.08em] text-[#b0a89e] mb-1">Google Meet link <span className="text-[#b0a89e]">(optional, shown to the client)</span></label>
            <input
              name="meetUrl"
              type="text"
              placeholder="https://meet.google.com/..."
              className="w-full rounded-xl border border-[#EDEBE6] text-[#1A1917] px-3 py-2 text-xs placeholder:text-[#b0a89e] focus:outline-none focus:border-[#C8B89A] transition-colors"
            />
          </div>
          {error && <p className="text-xs text-[#9B2335]">{error}</p>}
          <button
            type="submit"
            disabled={pending}
            className="px-4 py-1.5 rounded-xl bg-[#1A1917] text-white text-xs tracking-[0.08em] hover:bg-[#2C2520] transition-colors disabled:opacity-40"
          >
            {pending ? "Saving…" : "Save call"}
          </button>
        </form>
      )}

      {upcoming.length === 0 && past.length === 0 ? (
        <p className="text-xs text-[#b0a89e]">No calls scheduled yet.</p>
      ) : (
        <div className="space-y-2">
          {upcoming.map((call) => (
            <div key={call.id} className="flex items-center justify-between py-1.5 border-b border-[#EDEBE6] last:border-0">
              <p className="text-xs text-[#1A1917]">{call.title}</p>
              <span className="text-[10px] text-[#8C735A] tabular-nums">
                {new Date(call.scheduledAt).toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
              </span>
            </div>
          ))}
          {past.map((call) => (
            <div key={call.id} className="flex items-center justify-between py-1.5 border-b border-[#EDEBE6] last:border-0">
              <p className="text-xs text-[#7a7268]">{call.title}</p>
              <div className="flex items-center gap-3">
                <span className="text-[10px] text-[#b0a89e] tabular-nums">
                  {new Date(call.scheduledAt).toLocaleDateString("en-AU", { day: "numeric", month: "short" })}
                </span>
                {call.granolaUrl && (
                  <a
                    href={call.granolaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[10px] text-[#8C735A] hover:opacity-70 transition-opacity"
                  >
                    Transcript ↗
                  </a>
                )}
                {call.notesUrl && (
                  <a
                    href={call.notesUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[10px] text-[#b0a89e] hover:opacity-70 transition-opacity"
                  >
                    Docs ↗
                  </a>
                )}
                <Link
                  href={`/clients/${clientId}/calls/${call.id}`}
                  className="text-[10px] text-[#8C735A] hover:opacity-70 transition-opacity"
                >
                  Notes →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
