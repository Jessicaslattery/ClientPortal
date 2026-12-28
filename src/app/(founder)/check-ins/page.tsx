import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getWeekStart } from "@/lib/healthScore";
import Link from "next/link";
import { NotifyButton } from "./NotifyButton";
import { CheckInRespond } from "./CheckInRespond";
import { CompleteTick } from "./CompleteTick";
import { labelCheckInAnswers } from "@/lib/checkinLabels";

function initials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}

function energyColor(score: number) {
  if (score >= 7) return "bg-[#2D6A4F] text-white";
  if (score >= 4) return "bg-[#C8B89A] text-[#1A1917]";
  return "bg-[#9B2335] text-white";
}

function timeAgo(iso: Date) {
  const diff = Date.now() - iso.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return iso.toLocaleDateString("en-AU", { day: "numeric", month: "short" });
}

export default async function CheckInsDashboardPage() {
  await requireAuth("founder");

  const now = new Date();
  const weekStart = getWeekStart(now);

  const clients = await prisma.clientProfile.findMany({
    select: {
      id: true,
      founderName: true,
      businessName: true,
      checkIns: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: {
          id: true,
          completed: true,
          notCompleted: true,
          shifted: true,
          energyNote: true,
          bottleneck: true,
          clientExperience: true,
          stuck: true,
          energyScore: true,
          callNotes: true,
          createdAt: true,
          reviewedAt: true,
          weekNumber: true,
          monthNumber: true,
        },
      },
    },
    orderBy: { founderName: "asc" },
  });
  const qrs = await prisma.questionnaireResponse.findMany({
    where: { type: { in: ["consulting_check_in", "social_check_in"] }, clientProfileId: { in: clients.map((c) => c.id) } },
    orderBy: { createdAt: "desc" },
    select: { clientProfileId: true, type: true, answersJson: true },
  }).catch(() => []);
  const answersFor = (id: string) => {
    const q = qrs.find((r) => r.clientProfileId === id);
    return q ? labelCheckInAnswers(q.type, q.answersJson as string) : [];
  };
  const noteRows = await prisma.clientNote.findMany({ orderBy: { createdAt: "desc" }, take: 500 });
  const notesFor = (id: string) => noteRows.filter((n) => n.clientProfileId === id).slice(0, 10).map((n) => ({ id: n.id, body: n.body, createdAt: n.createdAt.toISOString() }));

  const thisWeek = clients.filter((c) => {
    const last = c.checkIns[0];
    return last && new Date(last.createdAt) >= weekStart;
  });
  const submitted = thisWeek.filter((c) => !c.checkIns[0]?.reviewedAt);
  const completedList = thisWeek.filter((c) => !!c.checkIns[0]?.reviewedAt);

  const notYet = clients.filter((c) => {
    const last = c.checkIns[0];
    return !last || new Date(last.createdAt) < weekStart;
  });

  const toReview = submitted.filter((c) => !c.checkIns[0]?.callNotes?.trim());

  const dateLabel = now.toLocaleDateString("en-AU", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).toUpperCase();

  const statCards = [
    { label: "Submitted", value: submitted.length, sub: "This week", color: "text-[#2D6A4F]" },
    { label: "To review", value: toReview.length, sub: "No notes yet", color: toReview.length > 0 ? "text-[#8C735A]" : "text-[#1A1917]" },
    { label: "Not yet", value: notYet.length, sub: "Haven't submitted", color: notYet.length > 0 ? "text-[#9B2335]" : "text-[#1A1917]" },
    { label: "Total clients", value: clients.length, sub: "Active", color: "text-[#1A1917]" },
  ];

  const renderRow = (c: (typeof clients)[number], reviewed: boolean) => {
              const ci = c.checkIns[0]!;
              return (
                <div key={c.id} className="flex flex-wrap items-center gap-4 px-6 py-4 hover:bg-[#FDFCF9] transition-colors">
                  {/* Avatar */}
                  <div className="w-9 h-9 rounded-full bg-[#EDE8E0] flex items-center justify-center flex-shrink-0">
                    <span className="text-[11px] font-[500] text-[#8C735A]">{initials(c.founderName)}</span>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="text-sm text-[#1A1917] font-[500] truncate">{c.founderName}</p>
                      <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-[600] ${energyColor(ci.energyScore)}`}>
                        {ci.energyScore}/10
                      </span>
                      {!ci.callNotes?.trim() && (
                        <span className="text-[9px] tracking-[0.1em] uppercase text-[#8C735A] border border-[#C8B89A]/50 rounded px-1.5 py-0.5">
                          To review
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#7a7268] truncate">{c.businessName}</p>
                    {ci.completed && (
                      <p className="text-[11px] text-[#b0a89e] mt-0.5 truncate">
                        ✓ {ci.completed.slice(0, 80)}{ci.completed.length > 80 ? "…" : ""}
                      </p>
                    )}
                    {ci.stuck && (
                      <p className="text-[11px] text-[#9B2335]/70 truncate">
                        ⚡ {ci.stuck.slice(0, 80)}{ci.stuck.length > 80 ? "…" : ""}
                      </p>
                    )}
                  </div>

                  {/* Right side */}
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className="text-[10px] text-[#b0a89e]">{timeAgo(ci.createdAt)}</span>
                    <CompleteTick id={ci.id} reviewed={reviewed} />
                    <Link
                      href={`/clients/${c.id}`}
                      className="px-3 py-1.5 rounded-xl bg-[#1A1917] text-white text-[10px] tracking-[0.08em] hover:bg-[#2C2520] transition-colors"
                    >
                      Open profile
                    </Link>
                  </div>
                  <div className="w-full">
                    <CheckInRespond
                      clientId={c.id}
                      notes={notesFor(c.id)}
                      answers={answersFor(c.id)}
                      checkIn={{
                        id: ci.id,
                        completed: ci.completed,
                        notCompleted: ci.notCompleted,
                        shifted: ci.shifted,
                        stuck: ci.stuck,
                        energyScore: ci.energyScore,
                        energyNote: ci.energyNote,
                        bottleneck: ci.bottleneck,
                        clientExperience: ci.clientExperience,
                      }}
                    />
                  </div>
                </div>
              );
  };

  return (
    <div className="max-w-4xl space-y-10">
      {/* Header */}
      <div className="flex items-end justify-between border-b border-[#EDEBE6] pb-6">
        <div>
          <p className="text-[9px] tracking-[0.22em] text-[#7a7268] mb-1">{dateLabel} · THIS WEEK</p>
          <h1 className="text-5xl font-[300] text-[#1A1917]">Check-ins</h1>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map((s) => (
          <div key={s.label} className="rounded-2xl border border-[#EDEBE6] bg-white p-5">
            <p className="text-[10px] tracking-[0.12em] uppercase text-[#b0a89e] mb-1">{s.label}</p>
            <p className={`text-5xl font-[300] my-2 ${s.color}`}>{s.value}</p>
            <p className="text-xs text-[#7a7268]">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Submitted this week */}
      <div className="rounded-2xl border border-[#EDEBE6] overflow-hidden">
        <div className="flex items-center gap-2 px-6 py-4 border-b border-[#EDEBE6] bg-[#FAFAF8]">
          <span className="w-2 h-2 rounded-full bg-[#2D6A4F]" />
          <h2 className="text-sm font-[500] text-[#1A1917]">Submitted</h2>
          <span className="text-sm text-[#b0a89e]">{submitted.length}</span>
        </div>

        {submitted.length === 0 ? (
          <p className="px-6 py-8 text-sm text-[#b0a89e]">No check-ins submitted this week yet.</p>
        ) : (
          <div className="divide-y divide-[#EDEBE6]">
            {submitted.map((c) => renderRow(c, false))}
          </div>
        )}
      </div>

      {/* Completed */}
      <div className="rounded-2xl border border-[#EDEBE6] overflow-hidden">
        <div className="flex items-center gap-2 px-6 py-4 border-b border-[#EDEBE6] bg-[#FAFAF8]">
          <span className="w-2 h-2 rounded-full bg-[#1A1917]" />
          <h2 className="text-sm font-[500] text-[#1A1917]">Completed</h2>
          <span className="text-sm text-[#b0a89e]">{completedList.length}</span>
        </div>
        {completedList.length === 0 ? (
          <p className="px-6 py-8 text-sm text-[#b0a89e]">Tick a check-in as complete once you have responded and it will move here.</p>
        ) : (
          <div className="divide-y divide-[#EDEBE6]">{completedList.map((c) => renderRow(c, true))}</div>
        )}
      </div>

      {/* Not yet submitted */}
      <div className="rounded-2xl border border-[#EDEBE6] overflow-hidden">
        <div className="flex items-center gap-2 px-6 py-4 border-b border-[#EDEBE6] bg-[#FAFAF8]">
          <span className="w-2 h-2 rounded-full bg-[#C8B89A]" />
          <h2 className="text-sm font-[500] text-[#1A1917]">Not yet</h2>
          <span className="text-sm text-[#b0a89e]">{notYet.length}</span>
        </div>

        {notYet.length === 0 ? (
          <p className="px-6 py-8 text-sm text-[#2D6A4F]">Everyone has submitted this week.</p>
        ) : (
          <div className="divide-y divide-[#EDEBE6]">
            {notYet.map((c) => {
              const lastCi = c.checkIns[0];
              return (
                <div key={c.id} className="flex items-center gap-4 px-6 py-4 hover:bg-[#FDFCF9] transition-colors">
                  {/* Avatar */}
                  <div className="w-9 h-9 rounded-full bg-[#F5F2ED] flex items-center justify-center flex-shrink-0">
                    <span className="text-[11px] font-[500] text-[#b0a89e]">{initials(c.founderName)}</span>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-[#1A1917] truncate">{c.founderName}</p>
                    <p className="text-xs text-[#b0a89e] truncate">
                      {lastCi
                        ? `Last check-in ${lastCi.createdAt.toLocaleDateString("en-AU", { day: "numeric", month: "short" })}`
                        : "No check-ins yet"}
                    </p>
                  </div>

                  {/* Right side */}
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className="text-[10px] tracking-[0.08em] text-[#8C735A] border border-[#C8B89A]/40 rounded-full px-2.5 py-1">
                      Due this week
                    </span>
                    <NotifyButton clientProfileId={c.id} />
                    <Link
                      href={`/clients/${c.id}`}
                      className="px-3 py-1.5 rounded-xl border border-[#EDEBE6] text-[#7a7268] text-[10px] tracking-[0.08em] hover:border-[#C8B89A] hover:text-[#1A1917] transition-colors"
                    >
                      View
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
