import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { currentWeekStart } from "@/lib/week";
import { computePercent, fmtValue } from "@/lib/goalProgress";
import { portalHref } from "@/lib/portalLinks";

export const dynamic = "force-dynamic";
export const metadata = { title: "My Progress · Pivot Co." };

const WEEK = 7 * 86400_000;

function Spark({ points }: { points: number[] }) {
  if (points.length < 2) return null;
  const w = 120, h = 32;
  const step = w / (points.length - 1);
  const d = points.map((p, i) => `${i === 0 ? "M" : "L"}${(i * step).toFixed(1)},${(h - (Math.max(0, Math.min(100, p)) / 100) * h).toFixed(1)}`).join(" ");
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="shrink-0" aria-hidden="true">
      <path d={d} fill="none" stroke="#8C735A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default async function ProgressPage() {
  const session = await requireAuth("client");
  if (!session.clientProfileId) redirect("/login");
  const id = session.clientProfileId;
  const pkg = session.package === "sms" ? "sms" : "consulting";

  const now = new Date();
  const monthAgo = new Date(now.getTime() - 30 * 86400_000);
  const [profile, goals, checkIns, tasksDone, tasksOpen, wins] = await Promise.all([
    prisma.clientProfile.findUnique({ where: { id }, select: { founderName: true, startDate: true } }),
    prisma.goal.findMany({ where: { clientProfileId: id }, include: { progressNotes: { orderBy: { createdAt: "asc" } } }, orderBy: { createdAt: "asc" } }),
    prisma.checkIn.findMany({ where: { clientProfileId: id }, select: { createdAt: true } }),
    prisma.task.count({ where: { clientProfileId: id, assignedTo: "client", completed: true, completedAt: { gte: monthAgo } } }),
    prisma.task.count({ where: { clientProfileId: id, assignedTo: "client", completed: false } }),
    prisma.clientWin.findMany({ where: { clientProfileId: id }, orderBy: { celebratedAt: "desc" }, take: 5 }),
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
  const weeksIn = profile?.startDate ? Math.max(1, Math.ceil((now.getTime() - profile.startDate.getTime()) / WEEK)) : null;

  const tiles = [
    { label: "Check-in streak", value: `${streak}`, note: streak === 1 ? "week in a row" : "weeks in a row" },
    { label: "Tasks done", value: `${tasksDone}`, note: `last 30 days, ${tasksOpen} still open` },
    { label: "Wins logged", value: `${wins.length === 5 ? "5+" : wins.length}`, note: "worth celebrating" },
    { label: "Time with Pivot", value: weeksIn ? `${weeksIn}` : "-", note: weeksIn === 1 ? "week" : "weeks" },
  ];

  return (
    <div className="space-y-10 max-w-4xl">
      <div>
        <h1 className="text-4xl font-[200] text-[#1A1917]">My Progress</h1>
        <p className="mt-1.5 text-sm text-[#7a7268]">Look how far you have come{profile ? `, ${profile.founderName.split(" ")[0]}` : ""}.</p>
      </div>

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

      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {tiles.map((t) => (
          <div key={t.label} className="border-t border-[#1A1917] pt-3">
            <p className="text-[9px] tracking-[0.18em] uppercase text-[#7a7268]">{t.label}</p>
            <p className="text-4xl font-[200] text-[#1A1917] mt-1">{t.value}</p>
            <p className="text-[11px] text-[#b0a89e] mt-0.5">{t.note}</p>
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[10px] tracking-[0.2em] uppercase text-[#7a7268]">Your goals</h2>
          <Link href={portalHref("/goals", pkg)} className="text-xs text-[#8C735A] underline">Update my goals</Link>
        </div>
        {goals.length === 0 ? (
          <p className="text-sm text-[#b0a89e]">No goals yet. Add one on the Goals page and your progress will show up here.</p>
        ) : (
          goals.map((g) => {
            const p = pct(g);
            const tracked = g.targetValue !== null && g.currentValue !== null;
            const history = [...g.progressNotes.map((n) => n.progress), p];
            const last = g.progressNotes[g.progressNotes.length - 1];
            return (
              <div key={g.id} className="rounded-2xl border border-[#EDEBE6] p-5 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm text-[#1A1917]">{g.title}</p>
                    {tracked && (
                      <p className="text-xs text-[#7a7268] mt-0.5">
                        {fmtValue(g.startValue, g.unit)} to {fmtValue(g.currentValue, g.unit)} now, aiming for {fmtValue(g.targetValue, g.unit)}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <Spark points={history} />
                    <span className="text-2xl font-[200] text-[#8C735A]">{p}%</span>
                  </div>
                </div>
                <div className="h-1.5 rounded-full bg-[#F5F3EF] overflow-hidden">
                  <div className="h-full rounded-full bg-[#8C735A]" style={{ width: `${p}%` }} />
                </div>
                {last && <p className="text-xs text-[#7a7268] italic">&ldquo;{last.note}&rdquo;</p>}
              </div>
            );
          })
        )}
      </section>

      {wins.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-[10px] tracking-[0.2em] uppercase text-[#7a7268]">Recent wins</h2>
          <ul className="space-y-2">
            {wins.map((w) => (
              <li key={w.id} className="text-sm text-[#1A1917] flex items-baseline justify-between gap-4 border-b border-[#EDEBE6] pb-2">
                <span>{w.title}</span>
                <span className="text-[11px] text-[#b0a89e] shrink-0">{w.celebratedAt.toLocaleDateString("en-AU", { day: "numeric", month: "short" })}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
