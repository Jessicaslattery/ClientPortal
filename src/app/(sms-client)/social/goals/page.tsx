import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { ProgressSummary } from "@/components/client/ProgressSummary";

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  active:      { label: "Active",      color: "#2D6A4F", bg: "#E5F2EC" },
  achieved:    { label: "Achieved",    color: "#2D5F8A", bg: "#E5EEF7" },
  paused:      { label: "Paused",      color: "#7B746B", bg: "#F5F1EB" },
  "on-track":  { label: "On track",   color: "#2D6A4F", bg: "#E5F2EC" },
  "at-risk":   { label: "At risk",    color: "#9B4F2A", bg: "#F5EAE0" },
  "not-started":{ label: "Not started", color: "#7B746B", bg: "#F5F1EB" },
};

export default async function GoalsPage() {
  const session = await requireAuth("client");
  if (!session.clientProfileId) redirect("/login");

  const goals = await prisma.goal.findMany({
    where: { clientProfileId: session.clientProfileId },
    orderBy: { createdAt: "asc" },
    include: {
      progressNotes: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });

  const now = new Date();
  const monthLabel = now.toLocaleDateString("en-AU", { month: "long", year: "numeric" });

  if (goals.length === 0) {
    return (
      <div className="space-y-8">
        <div>
          <p className="text-[9px] tracking-[0.22em] uppercase text-[#b0a89e]">{monthLabel}</p>
          <h1 className="mt-1 text-3xl font-[200] text-[#1A1917] tracking-tight">Goals</h1>
          <p className="mt-2 text-sm text-[#7a7268] font-[300] leading-relaxed max-w-xl">
            What you are working toward and how you are tracking.
          </p>
        </div>
        <div className="rounded-2xl border border-dashed border-[#EDEBE6] p-12 text-center">
          <p className="text-sm text-[#b0a89e]">Your goals haven&apos;t been set yet.</p>
          <p className="text-xs text-[#b0a89e]/70 mt-1">Your strategist will add these after your first session.</p>
        </div>
      </div>
    );
  }

  const achieved = goals.filter((g) => g.status === "achieved").length;
  const active = goals.filter((g) => ["active", "on-track"].includes(g.status)).length;
  const atRisk = goals.filter((g) => g.status === "at-risk").length;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[9px] tracking-[0.22em] uppercase text-[#b0a89e]">{monthLabel}</p>
        <h1 className="mt-1 text-3xl font-[200] text-[#1A1917] tracking-tight">Goals</h1>
        <p className="mt-2 text-sm text-[#7a7268] font-[300] leading-relaxed max-w-xl">
          What you are working toward and how you are tracking. Updated by your strategist.
        </p>
      </div>

      <ProgressSummary clientProfileId={session.clientProfileId} />

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Active",   value: active,   color: "#2D6A4F", bg: "#E5F2EC" },
          { label: "At risk",  value: atRisk,   color: "#9B4F2A", bg: "#F5EAE0" },
          { label: "Achieved", value: achieved, color: "#2D5F8A", bg: "#E5EEF7" },
        ].map((s) => (
          <div key={s.label} className="border border-[#EDEBE6] rounded-xl p-4 text-center">
            <p className="text-2xl font-[200]" style={{ color: s.color }}>{s.value}</p>
            <p className="text-[9px] tracking-[0.14em] uppercase mt-1" style={{ color: s.color }}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Goal cards */}
      <div className="space-y-4">
        {goals.map((goal) => {
          const sc = STATUS_CONFIG[goal.status] ?? STATUS_CONFIG["active"];
          const latestNote = goal.progressNotes[0];

          return (
            <div key={goal.id} className="border border-[#EDEBE6] rounded-2xl overflow-hidden bg-white">
              <div className="p-5">
                <div className="flex items-start gap-4">
                  {/* Progress ring */}
                  <div className="relative shrink-0" style={{ width: 72, height: 72 }}>
                    <svg width={72} height={72} className="-rotate-90">
                      <circle cx={36} cy={36} r={30} fill="none" stroke="#EDEBE6" strokeWidth="5" />
                      <circle
                        cx={36} cy={36} r={30}
                        fill="none"
                        stroke={sc.color}
                        strokeWidth="5"
                        strokeDasharray={2 * Math.PI * 30}
                        strokeDashoffset={2 * Math.PI * 30 * (1 - goal.progressPercent / 100)}
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-sm font-[300] text-[#1A1917]">
                      {goal.progressPercent}%
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1.5">
                      <span
                        className="text-[9px] tracking-[0.14em] uppercase px-2 py-0.5 rounded-full"
                        style={{ color: sc.color, background: sc.bg }}
                      >
                        {sc.label}
                      </span>
                    </div>
                    <p className="text-sm font-[300] text-[#1A1917] mb-0.5">{goal.title}</p>
                    {goal.description && (
                      <p className="text-xs text-[#7a7268] font-[300] leading-relaxed">{goal.description}</p>
                    )}

                    {(goal.baselineNote || goal.targetNote) && (
                      <div className="flex gap-6 mt-2">
                        {goal.baselineNote && (
                          <p className="text-[10px] text-[#b0a89e]">Start: {goal.baselineNote}</p>
                        )}
                        {goal.targetNote && (
                          <p className="text-[10px] text-[#b0a89e]">Target: {goal.targetNote}</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-4 pt-4 border-t border-[#EDEBE6]">
                  <div className="w-full bg-[#EDEBE6] rounded-full h-1.5 overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${Math.min(goal.progressPercent, 100)}%`, background: sc.color }}
                    />
                  </div>
                </div>

                {/* Latest note from strategist */}
                {latestNote && (
                  <div className="mt-4 bg-[#F5F3EF] rounded-xl p-3">
                    <p className="text-[9px] tracking-[0.18em] uppercase text-[#b0a89e] mb-1">Strategist note</p>
                    <p className="text-xs text-[#5a5450] font-[300] leading-relaxed">{latestNote.note}</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
