import { prisma } from "@/lib/db";
import { currentWeekStart } from "@/lib/week";
import { computePercent } from "@/lib/goalProgress";

const WEEK = 7 * 86400_000;

// Overall goal progress and a few headline numbers, shown at the top of the Goals page.
export async function ProgressSummary({ clientProfileId: id }: { clientProfileId: string }) {
  const now = new Date();
  const monthAgo = new Date(now.getTime() - 30 * 86400_000);
  const [goals, checkIns, tasksDone, tasksOpen, wins] = await Promise.all([
    prisma.goal.findMany({ where: { clientProfileId: id } }),
    prisma.checkIn.findMany({ where: { clientProfileId: id }, select: { createdAt: true } }),
    prisma.task.count({ where: { clientProfileId: id, assignedTo: "client", completed: true, completedAt: { gte: monthAgo } } }),
    prisma.task.count({ where: { clientProfileId: id, assignedTo: "client", completed: false } }),
    prisma.clientWin.count({ where: { clientProfileId: id } }),
  ]);

  // Weeks in a row with a check-in, counting back from this week (or last week if this week's is not in yet)
  const weeks = new Set(checkIns.map((c) => currentWeekStart(c.createdAt).getTime()));
  let cursor = currentWeekStart(now).getTime();
  if (!weeks.has(cursor)) cursor -= WEEK;
  let streak = 0;
  while (weeks.has(cursor)) { streak++; cursor -= WEEK; }

  const active = goals.filter((g) => g.status !== "paused");
  const pct = (g: (typeof goals)[number]) => computePercent(g.startValue, g.currentValue, g.targetValue) ?? g.progressPercent;
  const avg = active.length ? Math.round(active.reduce((s, g) => s + pct(g), 0) / active.length) : 0;
  const achieved = goals.filter((g) => g.status === "achieved" || pct(g) >= 100).length;

  const tiles = [
    { label: "Check-in streak", value: `${streak}`, note: streak === 1 ? "week in a row" : "weeks in a row" },
    { label: "Tasks done", value: `${tasksDone}`, note: `last 30 days, ${tasksOpen} still open` },
    { label: "Wins logged", value: `${wins}`, note: "worth celebrating" },
  ];

  return (
    <div className="space-y-8">
      <section className="rounded-3xl bg-[#F5F2ED] p-6 md:p-8 flex flex-wrap items-center gap-6">
        <div>
          <p className="text-[10px] tracking-[0.2em] uppercase text-[#7a7268]">Overall goal progress</p>
          <p className="text-6xl font-[200] text-[#1A1917] mt-1">{avg}<span className="text-2xl text-[#8C735A]">%</span></p>
        </div>
        <div className="flex-1 min-w-[200px] space-y-2">
          <div className="h-2 rounded-full bg-white overflow-hidden">
            <div className="h-full rounded-full bg-[#8C735A]" style={{ width: `${avg}%` }} />
          </div>
          <p className="text-xs text-[#7a7268]">
            {active.length} active goal{active.length === 1 ? "" : "s"}{achieved > 0 ? `, ${achieved} achieved` : ""}
          </p>
        </div>
      </section>
      <section className="grid grid-cols-3 gap-4">
        {tiles.map((t) => (
          <div key={t.label} className="border-t border-[#1A1917] pt-3">
            <p className="text-[9px] tracking-[0.18em] uppercase text-[#7a7268]">{t.label}</p>
            <p className="text-4xl font-[200] text-[#1A1917] mt-1">{t.value}</p>
            <p className="text-[11px] text-[#b0a89e] mt-0.5">{t.note}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
