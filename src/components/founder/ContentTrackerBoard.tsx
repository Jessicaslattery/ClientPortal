"use client";

import { useState, useTransition, useRef, useEffect } from "react";
import { updateTrackerStatusAction, updateTrackerNotesAction, carryForwardAction } from "@/app/(founder)/content-tracker/actions";
import type { ClientRow } from "./ContentTrackerWrapper";

type TrackerStatus = "not_started" | "in_progress" | "done";
type DeliverableField = keyof Omit<ClientRow, "clientProfileId" | "name" | "business" | "package" | "startDate" | "notes" | "completedAt">;
type FilterMode = "all" | "incomplete" | "in_progress" | "done";

// ─── Due date helpers ─────────────────────────────────────────────────────────

function mondayBefore(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  if (day === 1) d.setDate(d.getDate() - 7);
  else if (day === 0) d.setDate(d.getDate() - 6);
  else d.setDate(d.getDate() - (day - 1));
  return d;
}

function firstWeekdayOnOrAfter(date: Date, weekday: number): Date {
  const d = new Date(date);
  const day = d.getDay();
  d.setDate(d.getDate() + ((weekday - day + 7) % 7));
  return d;
}

function fmt(d: Date) {
  return d.toLocaleDateString("en-AU", { day: "numeric", month: "short" });
}

type DueDateKind = "monthly" | "quarterly" | "strategy-call" | "weekly-monday" | "weekly-tuesday" | "tuesday-1" | "tuesday-2" | "tuesday-3" | "tuesday-4";

function computeDueDate(year: number, month: number, kind: DueDateKind, startDate?: Date): Date {
  const firstOfMonth = new Date(year, month - 1, 1);
  if (kind === "monthly") return mondayBefore(firstOfMonth);
  if (kind.startsWith("tuesday-")) {
    // Weekly call: the nth Tuesday of the month
    const n = Number(kind.slice(8));
    const d = firstWeekdayOnOrAfter(firstOfMonth, 2);
    d.setDate(d.getDate() + 7 * (n - 1));
    return d;
  }
  if (kind === "weekly-monday" || kind === "weekly-tuesday") return firstOfMonth; // recurring, not a fixed date
  if (kind === "strategy-call") {
    // If client started this month, first Monday on/after start date; else first Monday of month
    if (startDate) {
      const sd = new Date(startDate);
      if (sd.getFullYear() === year && sd.getMonth() + 1 === month) {
        return firstWeekdayOnOrAfter(sd, 1);
      }
    }
    return firstWeekdayOnOrAfter(firstOfMonth, 1);
  }
  if (kind === "quarterly") {
    const qStarts = [1, 4, 7, 10];
    const next = qStarts.find((q) => q > month);
    const nextQMonth = next ?? qStarts[0];
    const nextQYear = next ? year : year + 1;
    return mondayBefore(new Date(nextQYear, nextQMonth - 1, 1));
  }
  return firstOfMonth;
}

function getDueLabelText(year: number, month: number, kind: DueDateKind, startDate?: Date): string {
  if (kind === "weekly-monday") return "Every Monday";
  if (kind === "weekly-tuesday") return "Every Tuesday";
  if (kind.startsWith("tuesday-")) {
    return computeDueDate(year, month, kind, startDate).toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short" });
  }
  return `Due ${fmt(computeDueDate(year, month, kind, startDate))}`;
}

function getDueStatus(year: number, month: number, kind: DueDateKind, status: TrackerStatus, startDate?: Date): "overdue" | "due-soon" | "ok" {
  if (status === "done") return "ok";
  if (kind === "weekly-monday" || kind === "weekly-tuesday") return "ok"; // recurring — no single due date
  const dueDate = computeDueDate(year, month, kind, startDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);
  const diffMs = due.getTime() - today.getTime();
  const diffDays = diffMs / (1000 * 60 * 60 * 24);
  if (diffDays < 0) return "overdue";
  if (diffDays <= 7) return "due-soon";
  return "ok";
}

// ─── Deliverable definitions ──────────────────────────────────────────────────

type Deliverable = { field: DeliverableField; label: string; sub?: string; dueKind: DueDateKind };

const SOCIAL_DELIVERABLES: Deliverable[] = [
  { field: "planStatus",            label: "Social Plan",       dueKind: "monthly" },
  { field: "storiesStatus",         label: "Story Outlines",    dueKind: "monthly" },
  { field: "analyticsStatus",       label: "Analytics Report",  dueKind: "monthly" },
  { field: "strategyCallStatus",    label: "Monthly Call",      sub: "1 per month", dueKind: "strategy-call" },
  { field: "accountAuditStatus",    label: "Account Audit",     sub: "Quarterly", dueKind: "quarterly" },
  { field: "competitorAuditStatus", label: "Competitor Audit",  sub: "Quarterly", dueKind: "quarterly" },
];

const CONSULTING_DELIVERABLES: Deliverable[] = [
  { field: "planStatus",            label: "Social Plan",          dueKind: "monthly" },
  { field: "storiesStatus",         label: "Story Outlines",       dueKind: "monthly" },
  { field: "analyticsStatus",       label: "Analytics Report",     dueKind: "monthly" },
  { field: "weeklyCall1Status",     label: "Call 1",               sub: "Week 1",    dueKind: "tuesday-1" },
  { field: "weeklyCall2Status",     label: "Call 2",               sub: "Week 2",    dueKind: "tuesday-2" },
  { field: "weeklyCall3Status",     label: "Call 3",               sub: "Week 3",    dueKind: "tuesday-3" },
  { field: "weeklyCall4Status",     label: "Call 4",               sub: "Week 4",    dueKind: "tuesday-4" },
  { field: "healthCheckStatus",     label: "Health Check",         sub: "Weekly",    dueKind: "weekly-monday" },
  { field: "accountAuditStatus",    label: "Account Audit",        sub: "Quarterly", dueKind: "quarterly" },
  { field: "competitorAuditStatus", label: "Competitor Audit",     sub: "Quarterly", dueKind: "quarterly" },
  { field: "roadmap90Status",       label: "90 Day Roadmap",       sub: "Quarterly", dueKind: "quarterly" },
  { field: "businessAuditStatus",   label: "Business Audit",       sub: "Quarterly", dueKind: "quarterly" },
];

// ─── Status ───────────────────────────────────────────────────────────────────

const STATUS_OPTIONS: { value: TrackerStatus; label: string; color: string; bg: string; dot: string }[] = [
  { value: "not_started", label: "—",           color: "#b0a89e", bg: "transparent", dot: "#d8d4cf" },
  { value: "in_progress", label: "In Progress", color: "#8C735A", bg: "#F5EFE5",     dot: "#8C735A" },
  { value: "done",        label: "Done",        color: "#2D6A4F", bg: "#E5F2EC",     dot: "#2D6A4F" },
];

// ─── Status cell ──────────────────────────────────────────────────────────────

function StatusCell({ clientProfileId, month, field, value, completedAt, dueStatus }: {
  clientProfileId: string;
  month: string;
  field: DeliverableField;
  value: TrackerStatus;
  completedAt: Record<string, string>;
  dueStatus: "overdue" | "due-soon" | "ok";
}) {
  const [current, setCurrent] = useState<TrackerStatus>(value);
  const [, startTransition] = useTransition();
  const idx = STATUS_OPTIONS.findIndex((o) => o.value === current);
  const opt = STATUS_OPTIONS[idx];
  const nextOpt = STATUS_OPTIONS[(idx + 1) % STATUS_OPTIONS.length];

  const stamp = completedAt[field];
  const stampText = stamp
    ? new Date(stamp).toLocaleDateString("en-AU", { day: "numeric", month: "short" })
    : null;

  const cellBg =
    current !== "done" && dueStatus === "overdue" ? "bg-red-50" :
    current !== "done" && dueStatus === "due-soon" ? "bg-amber-50" : "";

  function handleClick() {
    const next = nextOpt.value;
    setCurrent(next);
    startTransition(() => updateTrackerStatusAction(clientProfileId, month, field, next));
  }

  return (
    <div className={`w-full h-full flex flex-col items-center justify-center gap-0.5 ${cellBg} transition-colors`}>
      {current === "not_started" ? (
        <button onClick={handleClick} title="Click to set: In Progress" className="group">
          <span className={`w-5 h-5 rounded-full border-2 border-dashed transition-colors block
            ${dueStatus === "overdue" ? "border-red-300 group-hover:border-red-500" :
              dueStatus === "due-soon" ? "border-amber-300 group-hover:border-amber-500" :
              "border-[#d8d4cf] group-hover:border-[#8C735A]"}`}
          />
        </button>
      ) : (
        <button onClick={handleClick} title={`Click to set: ${nextOpt.label}`}>
          <span
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-medium tracking-[0.04em] border whitespace-nowrap transition-all hover:opacity-80"
            style={{ color: opt.color, background: opt.bg, borderColor: opt.dot + "55" }}
          >
            <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: opt.dot }} />
            {opt.label}
          </span>
        </button>
      )}
      {stampText && (
        <span className="text-[9px] text-[#2D6A4F] opacity-70">{stampText}</span>
      )}
      {current !== "done" && dueStatus === "overdue" && (
        <span className="text-[8px] text-red-400 font-medium tracking-wide">OVERDUE</span>
      )}
      {current !== "done" && dueStatus === "due-soon" && (
        <span className="text-[8px] text-amber-500 font-medium tracking-wide">DUE SOON</span>
      )}
    </div>
  );
}

// ─── Notes cell ───────────────────────────────────────────────────────────────

function NotesInlineCell({ clientProfileId, month, value }: { clientProfileId: string; month: string; value: string }) {
  const [notes, setNotes] = useState(value);
  const [saved, setSaved] = useState<"idle" | "saving" | "saved">("idle");
  const lastSaved = useRef(value);
  const ref = useRef<HTMLTextAreaElement>(null);
  const [, startTransition] = useTransition();

  // Grow with the text so longer notes are fully visible
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.max(48, el.scrollHeight)}px`;
  }, [notes]);

  function save() {
    if (notes === lastSaved.current) return;
    setSaved("saving");
    startTransition(async () => {
      await updateTrackerNotesAction(clientProfileId, month, notes);
      lastSaved.current = notes;
      setSaved("saved");
      setTimeout(() => setSaved("idle"), 1500);
    });
  }

  return (
    <div className="relative p-2">
      <textarea
        ref={ref}
        value={notes}
        onChange={(e) => { setNotes(e.target.value); if (saved !== "idle") setSaved("idle"); }}
        onBlur={save}
        rows={2}
        placeholder="Add a note…"
        className="block w-full resize-none rounded-xl bg-transparent px-3 py-2 text-xs leading-5 text-[#1A1917] placeholder:text-[#b0a89e] border border-transparent hover:bg-[#F9F7F4] focus:bg-white focus:border-[#C8B89A] focus:outline-none focus-visible:outline-none transition-colors"
        style={{ boxShadow: "none" }}
      />
      {saved !== "idle" && (
        <span className="pointer-events-none absolute bottom-3 right-4 text-[9px] text-[#2D6A4F]/80">
          {saved === "saving" ? "Saving…" : "Saved"}
        </span>
      )}
    </div>
  );
}

// ─── Tracker table ────────────────────────────────────────────────────────────

function TrackerTable({ rows, month, deliverables, filter }: {
  rows: ClientRow[];
  month: string;
  deliverables: Deliverable[];
  filter: FilterMode;
}) {
  const [y, m] = month.split("-").map(Number);
  const COL_W = 136;
  const NAME_W = 180;
  const NOTES_W = 260;

  const filteredRows = rows.filter((row) => {
    if (filter === "all") return true;
    if (filter === "incomplete") return deliverables.some((d) => row[d.field] !== "done");
    if (filter === "in_progress") return deliverables.some((d) => row[d.field] === "in_progress");
    if (filter === "done") return deliverables.every((d) => row[d.field] === "done");
    return true;
  });

  if (filteredRows.length === 0) {
    return (
      <div className="rounded-2xl border border-[#EDEBE6] px-6 py-8 text-center">
        <p className="text-sm text-[#b0a89e]">No clients match this filter.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-[#EDEBE6] bg-white [scrollbar-width:thin] [scrollbar-color:#DDD5C8_transparent]">
      <table style={{ minWidth: NAME_W + COL_W * deliverables.length + NOTES_W }} className="border-collapse w-full">
        <thead>
          <tr className="bg-[#F9F7F4]">
            <th
              className="text-left text-[9px] tracking-[0.14em] uppercase text-[#7a7268] font-medium px-4 py-3 border-b border-r border-[#EDEBE6] sticky left-0 z-10 bg-[#F9F7F4]"
              style={{ minWidth: NAME_W, width: NAME_W }}
            >
              Client
            </th>
            {deliverables.map((d) => {
              const dueLabel = getDueLabelText(y, m, d.dueKind);
              return (
                <th
                  key={d.field}
                  className="text-center px-2 py-2 border-b border-r border-[#EDEBE6]"
                  style={{ minWidth: COL_W, width: COL_W }}
                >
                  <p className="text-[9px] tracking-[0.1em] uppercase text-[#7a7268] font-medium leading-tight">{d.label}</p>
                  {d.sub && <p className="text-[8px] text-[#C8B89A] tracking-[0.06em] mt-0.5">{d.sub}</p>}
                  <p className="text-[9px] text-[#a89e94] mt-1 leading-tight">{dueLabel}</p>
                </th>
              );
            })}
            <th
              className="text-left text-[9px] tracking-[0.14em] uppercase text-[#7a7268] font-medium px-4 py-3 border-b border-[#EDEBE6]"
              style={{ minWidth: NOTES_W, width: NOTES_W }}
            >
              Notes
            </th>
          </tr>
        </thead>
        <tbody>
          {filteredRows.map((row, ri) => {
            const doneCount = deliverables.filter((d) => row[d.field] === "done").length;
            const isLast = ri === filteredRows.length - 1;
            return (
              <tr key={row.clientProfileId} className="group hover:bg-[#FDFCFA] transition-colors">
                <td
                  className={`px-4 py-3 border-r border-[#EDEBE6] sticky left-0 z-10 bg-white group-hover:bg-[#FDFCFA] transition-colors ${!isLast ? "border-b" : ""}`}
                  style={{ minWidth: NAME_W }}
                >
                  <p className="text-sm font-medium text-[#1A1917] leading-tight">{row.name}</p>
                  <p className="text-[10px] text-[#b0a89e] leading-tight mt-0.5">{row.business}</p>
                  <p className="text-[9px] text-[#C8B89A] mt-1">{doneCount}/{deliverables.length} done</p>
                </td>
                {deliverables.map((d) => {
                  const status = row[d.field] as TrackerStatus;
                  const ds = getDueStatus(y, m, d.dueKind, status, row.startDate);
                  return (
                    <td
                      key={d.field}
                      className={`border-r border-[#EDEBE6] p-0 ${!isLast ? "border-b" : ""}`}
                      style={{ minWidth: COL_W, height: 72 }}
                    >
                      <StatusCell
                        clientProfileId={row.clientProfileId}
                        month={month}
                        field={d.field}
                        value={status}
                        completedAt={row.completedAt}
                        dueStatus={ds}
                      />
                    </td>
                  );
                })}
                <td className={`${!isLast ? "border-b" : ""} border-[#EDEBE6] align-middle`} style={{ minWidth: NOTES_W, height: 72 }}>
                  <NotesInlineCell clientProfileId={row.clientProfileId} month={month} value={row.notes} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ─── Carry-forward banner ─────────────────────────────────────────────────────

function CarryForwardBanner({ month, prevMonth }: { month: string; prevMonth: string }) {
  const [done, setDone] = useState(false);
  const [, startTransition] = useTransition();

  if (done) return null;

  const prevLabel = new Date(Number(prevMonth.split("-")[0]), Number(prevMonth.split("-")[1]) - 1)
    .toLocaleDateString("en-AU", { month: "long" });

  function handleCarryForward() {
    startTransition(async () => {
      await carryForwardAction(prevMonth, month);
      setDone(true);
    });
  }

  return (
    <div className="flex items-center gap-4 px-4 py-3 rounded-xl bg-[#F5EFE5] border border-[#E8D9C4]">
      <div className="flex-1">
        <p className="text-sm font-medium text-[#8C735A]">Carry forward quarterly items from {prevLabel}?</p>
        <p className="text-[11px] text-[#b0a89e] mt-0.5">Monthly deliverables stay blank. Quarterly statuses (Account Audit, Competitor Audit, etc.) will copy across.</p>
      </div>
      <button
        onClick={handleCarryForward}
        className="shrink-0 px-4 py-2 rounded-lg bg-[#8C735A] text-white text-xs font-medium hover:bg-[#7A6249] transition-colors"
      >
        Carry Forward
      </button>
      <button
        onClick={() => setDone(true)}
        className="shrink-0 text-[#b0a89e] hover:text-[#1A1917] transition-colors"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M2 2l10 10M12 2L2 12"/></svg>
      </button>
    </div>
  );
}

// ─── Section ──────────────────────────────────────────────────────────────────

function Section({ title, rows, month, deliverables, emptyLabel, filter }: {
  title: string; rows: ClientRow[]; month: string; deliverables: Deliverable[]; emptyLabel: string; filter: FilterMode;
}) {
  const doneCount = rows.filter((r) => deliverables.every((d) => r[d.field] === "done")).length;
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <p className="text-[9px] tracking-[0.18em] uppercase text-[#7a7268]">{title}</p>
        {rows.length > 0 && <p className="text-[10px] text-[#b0a89e]">{doneCount} / {rows.length} fully complete</p>}
      </div>
      {rows.length === 0 ? (
        <div className="rounded-2xl border border-[#EDEBE6] px-6 py-10 text-center">
          <p className="text-sm text-[#b0a89e]">{emptyLabel}</p>
        </div>
      ) : (
        <TrackerTable key={month} rows={rows} month={month} deliverables={deliverables} filter={filter} />
      )}
    </div>
  );
}

// ─── Main board ───────────────────────────────────────────────────────────────

export function ContentTrackerBoard({ socialRows, consultingRows, month, prevMonth, hasPrevData, onMonthChange }: {
  socialRows: ClientRow[];
  consultingRows: ClientRow[];
  month: string;
  prevMonth: string;
  hasPrevData: boolean;
  onMonthChange: (m: string) => void;
}) {
  const [filter, setFilter] = useState<FilterMode>("all");

  const FILTER_OPTIONS: { value: FilterMode; label: string }[] = [
    { value: "all",         label: "All" },
    { value: "incomplete",  label: "Incomplete" },
    { value: "in_progress", label: "In Progress" },
    { value: "done",        label: "Done" },
  ];

  const allRows = [...socialRows, ...consultingRows];
  const hasAnyData = allRows.some((r) =>
    r.planStatus !== "not_started" || r.storiesStatus !== "not_started" || r.analyticsStatus !== "not_started"
  );

  return (
    <div className="space-y-8">
      {/* Month nav + filter */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-1">
          <button
            onClick={() => {
              const [y, m] = month.split("-").map(Number);
              onMonthChange(m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`);
            }}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-[#7a7268] hover:text-[#1A1917] hover:bg-[#F5F3EF] transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.3"><path d="M9 11L5 7l4-4"/></svg>
          </button>
          <span className="px-3 text-sm text-[#1A1917] min-w-[140px] text-center">
            {new Date(Number(month.split("-")[0]), Number(month.split("-")[1]) - 1).toLocaleDateString("en-AU", { month: "long", year: "numeric" })}
          </span>
          <button
            onClick={() => {
              const [y, m] = month.split("-").map(Number);
              onMonthChange(m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`);
            }}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-[#7a7268] hover:text-[#1A1917] hover:bg-[#F5F3EF] transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.3"><path d="M5 3l4 4-4 4"/></svg>
          </button>
        </div>

        {/* Filter tabs */}
        <div className="flex items-center gap-1 bg-[#F5F3EF] rounded-lg p-1">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setFilter(opt.value)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                filter === opt.value
                  ? "bg-white text-[#1A1917] shadow-sm"
                  : "text-[#7a7268] hover:text-[#1A1917]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Carry-forward banner — show when new month has no data but previous month does */}
      {hasPrevData && !hasAnyData && (
        <CarryForwardBanner month={month} prevMonth={prevMonth} />
      )}

      {/* Legend */}
      <div className="flex items-center gap-4 text-[10px] text-[#b0a89e]">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-sm bg-red-100 border border-red-200" />
          Overdue
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-sm bg-amber-100 border border-amber-200" />
          Due within 7 days
        </span>
        <span className="ml-auto text-[10px] text-[#b0a89e]">Click any cell to cycle status · Completion date stamps automatically</span>
      </div>

      <Section title="Social Strategy Clients" rows={socialRows} month={month} deliverables={SOCIAL_DELIVERABLES} emptyLabel="No active social strategy clients." filter={filter} />
      <Section title="Consulting Clients" rows={consultingRows} month={month} deliverables={CONSULTING_DELIVERABLES} emptyLabel="No active consulting clients." filter={filter} />
    </div>
  );
}
