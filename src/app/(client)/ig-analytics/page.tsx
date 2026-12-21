import { requireAuth } from "@/lib/auth";
import { syncInstagramAction } from "@/app/(client)/ig-connect/actions";
import { prisma } from "@/lib/db";
import { AnalyticsReportSection } from "@/components/client/AnalyticsReportSection";
import { requireAuth as requireAuthWrapper } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";

async function IgAnalyticsInner() {
  const session = await requireAuth("client");
  if (!session.clientProfileId) redirect("/login");

  const smsProfile = await prisma.smsClientProfile.findUnique({
    where: { clientProfileId: session.clientProfileId },
    select: {
      igHandle: true,
      instagramConnection: {
        select: {
          igUsername: true,
          connected: true,
          lastSyncAt: true,
          expiresAt: true,
        },
      },
      accountInsights: {
        orderBy: { date: "desc" },
        take: 90,
      },
    },
  });

  const connection = smsProfile?.instagramConnection ?? null;
  const insights = smsProfile?.accountInsights ?? [];

  if (!connection?.connected) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-4xl font-[200] text-[#1A1917]">Instagram Analytics</h1>
          <p className="mt-1.5 text-sm text-[#7a7268]">Connect your Instagram account to see your analytics.</p>
        </div>
        <div className="rounded-2xl border border-dashed border-[#EDEBE6] p-12 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#F5F3EF] flex items-center justify-center mx-auto">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#b0a89e" strokeWidth="1.5">
              <rect x="2" y="2" width="20" height="20" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="1" fill="#b0a89e" stroke="none" />
            </svg>
          </div>
          <div>
            <p className="text-sm text-[#1A1917]">Instagram not connected</p>
            <p className="text-xs text-[#b0a89e] mt-1">Connect your account to view reach, followers, and post performance.</p>
          </div>
          <Link
            href="/ig-connect"
            className="inline-block px-6 py-2.5 rounded-2xl bg-[#1A1917] text-[#FAFAF8] text-xs tracking-[0.12em] uppercase hover:bg-[#2C2520] transition-colors"
          >
            Connect Instagram
          </Link>
        </div>
      </div>
    );
  }

  // Group insights by metric
  const metricMap = new Map<string, { date: Date; value: number }[]>();
  for (const ins of insights) {
    const list = metricMap.get(ins.metric) ?? [];
    list.push({ date: ins.date, value: ins.value });
    metricMap.set(ins.metric, list);
  }

  const latestByMetric = (metric: string) => {
    const list = metricMap.get(metric);
    if (!list || list.length === 0) return null;
    return list.sort((a, b) => b.date.getTime() - a.date.getTime())[0].value;
  };

  const sumLast30 = (metric: string) => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 30);
    return (metricMap.get(metric) ?? [])
      .filter((r) => r.date >= cutoff)
      .reduce((s, r) => s + r.value, 0);
  };

  const followers = latestByMetric("followers");
  const reach30 = sumLast30("reach");
  const impressions30 = sumLast30("impressions");
  const profileVisits30 = sumLast30("profile_visits");
  const followersGained30 = sumLast30("followers_gained");

  const stats = [
    { label: "Followers", value: followers != null ? followers.toLocaleString() : "-", sub: "current" },
    { label: "Reach", value: reach30 ? reach30.toLocaleString() : "-", sub: "last 30 days" },
    { label: "Impressions", value: impressions30 ? impressions30.toLocaleString() : "-", sub: "last 30 days" },
    { label: "Profile Visits", value: profileVisits30 ? profileVisits30.toLocaleString() : "-", sub: "last 30 days" },
    { label: "New Followers", value: followersGained30 ? `+${followersGained30.toLocaleString()}` : "-", sub: "last 30 days" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-4xl font-[200] text-[#1A1917]">Instagram Analytics</h1>
          <p className="mt-1.5 text-sm text-[#7a7268]">
            @{connection.igUsername}
            {connection.lastSyncAt && (
              <span className="ml-2 text-[#b0a89e]">
                · synced {new Date(connection.lastSyncAt).toLocaleDateString("en-AU", { day: "numeric", month: "short" })}
              </span>
            )}
          </p>
        </div>
        <form action={syncInstagramAction}>
          <button className="px-4 py-2 rounded-2xl border border-[#EDEBE6] text-xs text-[#7a7268] hover:border-[#8C735A] transition-colors">Refresh now</button>
        </form>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-[#EDEBE6] bg-white p-4 space-y-1">
            <p className="text-[9px] tracking-[0.18em] uppercase text-[#b0a89e]">{s.label}</p>
            <p className="text-2xl font-[200] text-[#1A1917]">{s.value}</p>
            <p className="text-[10px] text-[#b0a89e]">{s.sub}</p>
          </div>
        ))}
      </div>

      {insights.length === 0 && (
        <div className="rounded-2xl border border-dashed border-[#EDEBE6] p-8 text-center">
          <p className="text-sm text-[#b0a89e]">No insight data yet. Data will appear after your first sync.</p>
        </div>
      )}
    </div>
  );
}

export default async function AnalyticsPage() {
  const session = await requireAuthWrapper("client");
  if (!session.clientProfileId) redirect("/login");
  return (
    <div className="space-y-14">
      <IgAnalyticsInner />
      <div className="border-t border-[#EDEBE6] pt-10">
        <AnalyticsReportSection clientProfileId={session.clientProfileId} />
      </div>
    </div>
  );
}
