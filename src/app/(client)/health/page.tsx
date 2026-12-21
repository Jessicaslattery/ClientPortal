import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getWeekStart, getPreviousWeekStarts } from "@/lib/healthScore";

export const dynamic = "force-dynamic";

type Card = {
  key: string;
  label: string;
  fmt: (v: number) => string;
  /** false = more is not automatically better (so never called a win or a dip) */
  higherIsBetter: boolean;
};

const CARDS: Card[] = [
  { key: "revenue", label: "Revenue", fmt: (v) => `$${Math.round(v).toLocaleString("en-AU")}`, higherIsBetter: true },
  { key: "leads", label: "New leads", fmt: (v) => String(v), higherIsBetter: true },
  { key: "callsBooked", label: "Sales calls booked", fmt: (v) => String(v), higherIsBetter: true },
  { key: "callsConverted", label: "Clients won", fmt: (v) => String(v), higherIsBetter: true },
  { key: "contentPieces", label: "Posts published", fmt: (v) => String(v), higherIsBetter: true },
  { key: "contentEnquiries", label: "Enquiries from content", fmt: (v) => String(v), higherIsBetter: true },
  { key: "followerGrowth", label: "New followers", fmt: (v) => String(v), higherIsBetter: true },
  { key: "energyScore", label: "Energy", fmt: (v) => `${v}/10`, higherIsBetter: true },
  { key: "hoursWorked", label: "Hours worked", fmt: (v) => `${v}h`, higherIsBetter: false },
];

function Sparkline({ values }: { values: (number | null)[] }) {
  const pts = values.map((v, i) => (v == null ? null : { v, i })).filter(Boolean) as { v: number; i: number }[];
  if (pts.length < 2) return <div className="h-8" />;
  const min = Math.min(...pts.map((p) => p.v));
  const max = Math.max(...pts.map((p) => p.v));
  const span = max - min || 1;
  const w = 120;
  const h = 32;
  const x = (i: number) => (i / (values.length - 1)) * w;
  const y = (v: number) => h - 4 - ((v - min) / span) * (h - 8);
  const d = pts.map((p, k) => `${k === 0 ? "M" : "L"}${x(p.i).toFixed(1)} ${y(p.v).toFixed(1)}`).join(" ");
  const last = pts[pts.length - 1];
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="overflow-visible">
      <path d={d} fill="none" stroke="#8C735A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={x(last.i)} cy={y(last.v)} r="2.5" fill="#8C735A" />
    </svg>
  );
}

export default async function HealthPage() {
  const session = await requireAuth("client");
  if (!session.clientProfileId) redirect("/login");
  const cid = session.clientProfileId;

  const now = new Date();
  const thisWeek = getWeekStart(now);
  const weekStarts = getPreviousWeekStarts(8, now); // oldest to newest
  const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const [profile, cards, wins30, tasksDone30, goals, allWeeks] = await Promise.all([
    prisma.clientProfile.findUnique({ where: { id: cid }, select: { founderName: true, weeklyFocus: true } }),
    prisma.weeklyScorecard.findMany({ where: { clientProfileId: cid, weekStart: { gte: weekStarts[0] } }, orderBy: { weekStart: "asc" } }),
    prisma.clientWin.count({ where: { clientProfileId: cid, celebratedAt: { gte: monthAgo } } }),
    prisma.task.count({ where: { clientProfileId: cid, assignedTo: "client", completed: true, completedAt: { gte: monthAgo } } }),
    prisma.goal.findMany({ where: { clientProfileId: cid }, select: { progressPercent: true } }),
    prisma.weeklyScorecard.findMany({ where: { clientProfileId: cid }, select: { weekStart: true }, orderBy: { weekStart: "desc" }, take: 60 }),
  ]);

  const byWeek = new Map(cards.map((s) => [s.weekStart.toISOString(), s]));
  const series = (key: string) =>
    weekStarts.map((w) => {
      const row = byWeek.get(w.toISOString()) as unknown as Record<string, number | null> | undefined;
      const v = row?.[key];
      return typeof v === "number" ? v : null;
    });

  // Streak of consecutive weeks with a check-in (this week not yet done does not break it)
  const have = new Set(allWeeks.map((w) => w.weekStart.toISOString()));
  let streak = 0;
  const cursor = new Date(thisWeek);
  if (!have.has(cursor.toISOString())) cursor.setUTCDate(cursor.getUTCDate() - 7);
  while (have.has(cursor.toISOString())) {
    streak++;
    cursor.setUTCDate(cursor.getUTCDate() - 7);
  }

  // What the client has chosen to track, with comparison against their own recent average
  const tracked = CARDS.map((c) => {
    const vals = series(c.key);
    const present = vals.map((v, i) => ({ v, i })).filter((p) => p.v != null) as { v: number; i: number }[];
    if (present.length === 0) return null;
    const latest = present[present.length - 1];
    const before = present.slice(0, -1).slice(-4).map((p) => p.v);
    const avg = before.length ? before.reduce((a, b) => a + b, 0) / before.length : null;
    const change = avg && avg > 0 ? (latest.v - avg) / avg : null;
    const max = Math.max(...present.map((p) => p.v));
    const best = present.length >= 3 && latest.v === max && latest.v > 0 && before.some((b) => b < latest.v);
    return { ...c, vals, latest: latest.v, avg, change, best, isThisWeek: latest.i === vals.length - 1 };
  }).filter(Boolean) as NonNullable<ReturnType<typeof Object>>[] as {
    key: string; label: string; fmt: (v: number) => string; higherIsBetter: boolean;
    vals: (number | null)[]; latest: number; avg: number | null; change: number | null; best: boolean; isThisWeek: boolean;
  }[];

  // Only good news goes in the highlights
  const highlights = tracked
    .filter((t) => t.higherIsBetter)
    .map((t) => {
      if (t.best) return { score: 2, text: `Your best week yet for ${t.label.toLowerCase()}: ${t.fmt(t.latest)}.` };
      if (t.change != null && t.change >= 0.1) return { score: t.change, text: `${t.label} is up ${Math.round(t.change * 100)}% on your recent average.` };
      return null;
    })
    .filter(Boolean)
    .sort((a, b) => (b!.score - a!.score))
    .slice(0, 3) as { score: number; text: string }[];

  const goalsMoving = goals.filter((g) => g.progressPercent > 0).length;
  const firstName = (profile?.founderName ?? "").split(" ")[0] || "there";

  const stats = [
    { label: "Weeks checked in a row", value: streak },
    { label: "Wins logged this month", value: wins30 },
    { label: "Tasks done this month", value: tasksDone30 },
    { label: "Goals moving", value: `${goalsMoving}/${goals.length}` },
  ];

  return (
    <div className="space-y-10 pb-16">
      <div>
        <h1 className="text-4xl font-[200] text-[#1A1917]">Business Health</h1>
        <p className="mt-1.5 text-sm text-[#7a7268]">Your own numbers, your own trends. Nothing to measure up to but your past self.</p>
      </div>

      {/* Highlights */}
      <div className="rounded-2xl border border-[#EDEBE6] bg-white p-6">
        <p className="text-[10px] tracking-[0.15em] uppercase text-[#7a7268] mb-3">What&apos;s going well, {firstName}</p>
        {highlights.length > 0 ? (
          <ul className="space-y-2">
            {highlights.map((h, i) => (
              <li key={i} className="flex gap-3 text-sm text-[#1A1917]">
                <span className="text-[#2D6A4F]">●</span>
                <span>{h.text}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-[#7a7268]">
            {tracked.length === 0
              ? "Your trends will appear here after your first weekly check-in."
              : "Keep checking in. Your trends and wins show up here as the weeks add up."}
          </p>
        )}
        {profile?.weeklyFocus && (
          <div className="mt-5 pt-5 border-t border-[#EDEBE6]">
            <p className="text-[10px] tracking-[0.15em] uppercase text-[#b0a89e] mb-1.5">Your focus right now</p>
            <p className="text-sm text-[#1A1917] leading-6">{profile.weeklyFocus}</p>
          </div>
        )}
      </div>

      {/* Momentum */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {stats.map((s) => (
          <div key={s.label} className="border-t border-[#1A1917] pt-4">
            <p className="text-[9px] tracking-[0.2em] uppercase text-[#7B746B]">{s.label}</p>
            <p className="text-4xl font-[200] text-[#1A1917] mt-2">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Trends */}
      <div>
        <div className="flex items-end justify-between mb-4">
          <p className="text-[10px] tracking-[0.15em] uppercase text-[#7a7268]">Your last 8 weeks</p>
          <Link href="/check-in" className="text-xs tracking-[0.1em] uppercase text-[#8C735A] hover:opacity-70">
            Add this week&apos;s check-in →
          </Link>
        </div>
        {tracked.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#EDEBE6] p-10 text-center">
            <p className="text-sm text-[#7a7268]">No numbers yet.</p>
            <p className="text-xs text-[#b0a89e] mt-1">Your weekly check-in fills this in. Only what you choose to log appears here, so skip anything you already track elsewhere.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {tracked.map((t) => {
              const up = t.change != null && t.change >= 0.05;
              const down = t.change != null && t.change <= -0.05;
              return (
                <div key={t.key} className="rounded-2xl border border-[#EDEBE6] bg-white p-5">
                  <p className="text-[9px] tracking-[0.15em] uppercase text-[#b0a89e]">{t.label}</p>
                  <div className="mt-1 flex items-end justify-between gap-3">
                    <p className="text-3xl font-[200] text-[#1A1917]">{t.fmt(t.latest)}</p>
                    <Sparkline values={t.vals} />
                  </div>
                  <p className="mt-2 text-xs text-[#7a7268]">
                    {t.change == null
                      ? "Building your baseline"
                      : !t.higherIsBetter
                        ? `Around ${t.fmt(t.avg ?? t.latest)} on average lately`
                        : up
                          ? <span className="text-[#2D6A4F]">Up on your recent average</span>
                          : down
                            ? "A quieter week than usual"
                            : "Steady with your recent average"}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
