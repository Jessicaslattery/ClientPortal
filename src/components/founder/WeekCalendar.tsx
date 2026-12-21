"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { scheduleCallAction } from "@/app/(founder)/calendar/actions";

export type ClientOption = {
  id: string;
  name: string;
  businessName: string;
};

export type CalendarCall = {
  id: string;
  title: string;
  scheduledAt: string;
  clientProfileId: string;
  clientName: string;
  businessName: string;
  completedAt: string | null;
};

const HOUR_START = 7;
const HOUR_END = 20;
const HOUR_HEIGHT = 64;
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function getWeekDates(weekOffset: number): Date[] {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((dayOfWeek + 6) % 7) + weekOffset * 7);
  monday.setHours(0, 0, 0, 0);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d;
  });
}

function timeLabel(hour: number) {
  const h = hour % 12 || 12;
  return `${h}${hour < 12 ? "am" : "pm"}`;
}

function callTop(scheduledAt: string): number {
  const d = new Date(scheduledAt);
  const hours = d.getHours() + d.getMinutes() / 60;
  return (hours - HOUR_START) * HOUR_HEIGHT;
}

function callHeight(scheduledAt: string): number {
  return HOUR_HEIGHT; // 1 hour default
}

function formatTime(isoStr: string): string {
  const d = new Date(isoStr);
  return d.toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit", hour12: true });
}

export function WeekCalendar({ calls, weekOffset, clients = [] }: { calls: CalendarCall[]; weekOffset: number; clients?: ClientOption[] }) {
  const router = useRouter();
  const weekDates = getWeekDates(weekOffset);
  const [showModal, setShowModal] = useState(false);
  const [modalDate, setModalDate] = useState("");
  const [modalTime, setModalTime] = useState("10:00");
  const [modalClient, setModalClient] = useState("");
  const [modalTitle, setModalTitle] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSchedule() {
    if (!modalClient || !modalTitle.trim() || !modalDate) {
      setError("All fields are required.");
      return;
    }
    setSaving(true);
    setError("");
    const scheduledAt = `${modalDate}T${modalTime}:00`;
    const result = await scheduleCallAction(modalClient, modalTitle, scheduledAt);
    setSaving(false);
    if (result.error) { setError(result.error); return; }
    setShowModal(false);
    setModalTitle("");
    router.refresh();
  }

  function openModalForDate(date: Date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    setModalDate(`${y}-${m}-${d}`);
    setModalClient(clients[0]?.id ?? "");
    setModalTitle("");
    setError("");
    setShowModal(true);
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const totalHours = HOUR_END - HOUR_START;
  const gridHeight = totalHours * HOUR_HEIGHT;

  function goTo(offset: number) {
    router.push(`/calendar?week=${offset}`);
  }

  const monthLabel = weekDates[0].toLocaleDateString("en-AU", { month: "long", year: "numeric" }).toUpperCase();
  const isCurrentWeek = weekOffset === 0;

  return (
    <div className="space-y-5">
      {/* Schedule call modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-xl font-[300] text-[#1A1917] mb-5">Schedule a call</h3>
            <div className="space-y-4">
              <div>
                <label className="text-[9px] tracking-[0.2em] text-[#7a7268] block mb-1.5">Client</label>
                <select
                  value={modalClient}
                  onChange={(e) => setModalClient(e.target.value)}
                  className="w-full border border-[#EDEBE6] rounded-lg px-3 py-2.5 text-sm text-[#1A1917] focus:outline-none focus:border-[#8C735A]/50"
                >
                  {clients.length === 0 && <option value="">No active clients</option>}
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}{c.businessName ? ` — ${c.businessName}` : ""}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[9px] tracking-[0.2em] text-[#7a7268] block mb-1.5">Title</label>
                <input
                  type="text"
                  value={modalTitle}
                  onChange={(e) => setModalTitle(e.target.value)}
                  placeholder="e.g. Month 1, Week 2 — Strategy Call"
                  className="w-full border border-[#EDEBE6] rounded-lg px-3 py-2.5 text-sm text-[#1A1917] focus:outline-none focus:border-[#8C735A]/50"
                />
              </div>
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="text-[9px] tracking-[0.2em] text-[#7a7268] block mb-1.5">Date</label>
                  <input
                    type="date"
                    value={modalDate}
                    onChange={(e) => setModalDate(e.target.value)}
                    className="w-full border border-[#EDEBE6] rounded-lg px-3 py-2.5 text-sm text-[#1A1917] focus:outline-none focus:border-[#8C735A]/50"
                  />
                </div>
                <div className="w-28">
                  <label className="text-[9px] tracking-[0.2em] text-[#7a7268] block mb-1.5">Time</label>
                  <input
                    type="time"
                    value={modalTime}
                    onChange={(e) => setModalTime(e.target.value)}
                    className="w-full border border-[#EDEBE6] rounded-lg px-3 py-2.5 text-sm text-[#1A1917] focus:outline-none focus:border-[#8C735A]/50"
                  />
                </div>
              </div>
              {error && <p className="text-xs text-red-500">{error}</p>}
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 py-2.5 rounded-xl border border-[#EDEBE6] text-sm text-[#7a7268] hover:border-[#8C735A]/40 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSchedule}
                disabled={saving}
                className="flex-1 py-2.5 rounded-xl bg-[#1A1917] text-sm text-white hover:bg-[#2a2925] transition-colors disabled:opacity-50"
              >
                {saving ? "Saving..." : "Schedule"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Week nav */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <button
              onClick={() => goTo(weekOffset - 1)}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#7a7268] hover:bg-[#F5F3EF] hover:text-[#1A1917] transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.3">
                <path d="M9 2.5L4.5 7 9 11.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              onClick={() => goTo(weekOffset + 1)}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#7a7268] hover:bg-[#F5F3EF] hover:text-[#1A1917] transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.3">
                <path d="M5 2.5L9.5 7 5 11.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
          <span className="text-[9px] tracking-[0.22em] text-[#7a7268]">{monthLabel}</span>
        </div>
        <div className="flex items-center gap-2">
          {!isCurrentWeek && (
            <button
              onClick={() => goTo(0)}
              className="px-3 py-1.5 rounded-lg border border-[#EDEBE6] text-[10px] tracking-[0.08em] text-[#7a7268] hover:border-[#8C735A]/40 hover:text-[#1A1917] transition-colors"
            >
              Today
            </button>
          )}
          <button
            onClick={() => openModalForDate(weekDates[0])}
            className="px-3 py-1.5 rounded-lg bg-[#1A1917] text-[10px] tracking-[0.08em] text-white hover:bg-[#2a2925] transition-colors"
          >
            + Schedule call
          </button>
        </div>
      </div>

      {/* Calendar grid — desktop only */}
      <div className="hidden md:block rounded-2xl border border-[#EDEBE6] overflow-hidden bg-white">
        {/* Day header row */}
        <div className="flex border-b border-[#EDEBE6]">
          <div className="w-14 shrink-0 border-r border-[#EDEBE6]" />
          {weekDates.map((date, i) => {
            const isToday = date.getTime() === today.getTime();
            return (
              <div
                key={i}
                className="flex-1 min-w-0 py-3 text-center border-r border-[#EDEBE6] last:border-r-0"
              >
                <p className={`text-[9px] tracking-[0.18em] ${isToday ? "text-[#8C735A]" : "text-[#b0a89e]"}`}>
                  {DAYS[i]}
                </p>
                <p className={`text-base font-[400] mt-0.5 ${isToday ? "text-[#1A1917] font-[500]" : "text-[#7a7268]"}`}>
                  {date.getDate()}
                </p>
              </div>
            );
          })}
        </div>

        {/* Time grid */}
        <div className="flex overflow-y-auto" style={{ maxHeight: "60vh" }}>
          {/* Time labels */}
          <div className="w-14 shrink-0 border-r border-[#EDEBE6]">
            {Array.from({ length: totalHours }, (_, i) => (
              <div
                key={i}
                className="border-b border-[#EDEBE6] flex items-start justify-end pr-2 pt-1"
                style={{ height: HOUR_HEIGHT }}
              >
                <span className="text-[9px] text-[#c0b8b0]">{timeLabel(HOUR_START + i)}</span>
              </div>
            ))}
          </div>

          {/* Day columns */}
          {weekDates.map((date, dayIdx) => {
            const dayStart = new Date(date);
            dayStart.setHours(0, 0, 0, 0);
            const dayEnd = new Date(date);
            dayEnd.setHours(23, 59, 59, 999);

            const dayCalls = calls.filter((c) => {
              const d = new Date(c.scheduledAt);
              return d >= dayStart && d <= dayEnd;
            });

            const isToday = date.getTime() === today.getTime();

            return (
              <div
                key={dayIdx}
                className={`flex-1 min-w-0 relative border-r border-[#EDEBE6] last:border-r-0 ${isToday ? "bg-[#FAFAF8]" : ""}`}
                style={{ height: gridHeight }}
              >
                {/* Hour lines */}
                {Array.from({ length: totalHours }, (_, i) => (
                  <div
                    key={i}
                    className="absolute left-0 right-0 border-b border-[#EDEBE6]"
                    style={{ top: i * HOUR_HEIGHT, height: HOUR_HEIGHT }}
                  />
                ))}

                {/* Call blocks */}
                {dayCalls.map((call) => {
                  const top = callTop(call.scheduledAt);
                  const height = callHeight(call.scheduledAt);
                  if (top < 0 || top > gridHeight) return null;
                  const done = !!call.completedAt;
                  return (
                    <Link
                      key={call.id}
                      href={`/clients/${call.clientProfileId}`}
                      className="absolute left-1 right-1 rounded-lg px-2 py-1.5 overflow-hidden transition-all hover:brightness-95 group"
                      style={{
                        top: top + 2,
                        height: height - 4,
                        backgroundColor: done ? "#F0EDE8" : "#1A1917",
                        border: done ? "1px solid #EDEBE6" : "none",
                      }}
                    >
                      <p className={`text-[9px] font-[500] leading-tight truncate ${done ? "text-[#b0a89e]" : "text-[#C8B89A]"}`}>
                        {formatTime(call.scheduledAt)}
                      </p>
                      <p className={`text-[11px] leading-tight truncate mt-0.5 ${done ? "text-[#7a7268]" : "text-white"}`}>
                        {call.businessName || call.clientName}
                      </p>
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile list view — hidden on desktop */}
      <div className="md:hidden space-y-3">
        {weekDates.map((date, dayIdx) => {
          const dayStart = new Date(date);
          dayStart.setHours(0, 0, 0, 0);
          const dayEnd = new Date(date);
          dayEnd.setHours(23, 59, 59, 999);
          const dayCalls = calls.filter((c) => {
            const d = new Date(c.scheduledAt);
            return d >= dayStart && d <= dayEnd;
          });
          if (dayCalls.length === 0) return null;
          return (
            <div key={dayIdx} className="rounded-xl border border-[#EDEBE6] overflow-hidden">
              <div className="px-4 py-2 bg-[#FAFAF8] border-b border-[#EDEBE6]">
                <p className="text-[9px] tracking-[0.18em] text-[#7a7268]">
                  {DAYS[dayIdx]} {date.getDate()}
                </p>
              </div>
              {dayCalls.map((call) => (
                <Link
                  key={call.id}
                  href={`/clients/${call.clientProfileId}`}
                  className="flex items-center justify-between px-4 py-3 hover:bg-[#FAFAF8] transition-colors border-b border-[#EDEBE6] last:border-b-0"
                >
                  <div>
                    <p className="text-sm text-[#1A1917]">{call.businessName || call.clientName}</p>
                    <p className="text-[10px] text-[#7a7268] mt-0.5">{call.title}</p>
                  </div>
                  <p className="text-[10px] text-[#b0a89e]">{formatTime(call.scheduledAt)}</p>
                </Link>
              ))}
            </div>
          );
        })}
        {weekDates.every((date) => {
          const start = new Date(date); start.setHours(0,0,0,0);
          const end = new Date(date); end.setHours(23,59,59,999);
          return !calls.some((c) => { const d = new Date(c.scheduledAt); return d >= start && d <= end; });
        }) && (
          <p className="text-sm text-[#b0a89e] text-center py-6">No calls this week</p>
        )}
      </div>
    </div>
  );
}
