import Link from "next/link";
import { prisma } from "@/lib/db";

const DAY = 24 * 60 * 60 * 1000;

function delta(now: number, prev: number) {
  if (!prev) return null;
  const p = Math.round(((now - prev) / prev) * 100);
  return p;
}

const RANGES = [
  { days: 7, label: "7 days", title: "this week" },
  { days: 30, label: "30 days", title: "last 30 days" },
  { days: 90, label: "3 months", title: "last 3 months" },
];

// Instagram numbers for every connected client over the chosen range, compared with the same length before it.
export async function IgWeeklyOverview({ days = 7 }: { days?: number }) {
  const range = RANGES.find((x) => x.days === days) ?? RANGES[0];
  const since = new Date(Date.now() - 2 * range.days * DAY);
  const clients = await prisma.clientProfile.findMany({
    where: { isActive: true },
    select: { id: true, founderName: true, businessName: true, smsClientProfile: { select: { id: true, igHandle: true, instagramConnection: { select: { connected: true, igUsername: true, lastSyncAt: true, media: { where: { timestamp: { gte: since } }, select: { timestamp: true, insights: { select: { metric: true, value: true } } } } } }, accountInsights: { where: { date: { gte: since } }, select: { date: true, metric: true, value: true } } } } },
    orderBy: { founderName: "asc" },
  }).catch(() => []);

  const cutoff = Date.now() - range.days * DAY;
  const rows = clients.map((c) => {
    const conn = c.smsClientProfile?.instagramConnection;
    const ins = c.smsClientProfile?.accountInsights ?? [];
    const sum = (metric: string, recent: boolean) =>
      ins.filter((i) => i.metric === metric && (new Date(i.date).getTime() >= cutoff) === recent).reduce((a, b) => a + b.value, 0);
    const followers = [...ins].filter((i) => i.metric === "followers").sort((a, b) => +new Date(b.date) - +new Date(a.date))[0]?.value ?? null;
    const reach = sum("reach", true);
    const prevReach = sum("reach", false);
    const gained = sum("followers_gained", true);
    const posts = (conn?.media ?? []).filter((m) => m.timestamp && +new Date(m.timestamp) >= cutoff);
    const engagement = posts.reduce((a, m) => a + (m.insights.find((x) => x.metric === "total_interactions")?.value ?? 0), 0);
    return { c, connected: !!conn?.connected, handle: conn?.igUsername ?? c.smsClientProfile?.igHandle, lastSync: conn?.lastSyncAt, followers, reach, prevReach, gained, posts: posts.length, engagement };
  });

  const connected = rows.filter((r) => r.connected);

  return (
    <section className="rounded-2xl border border-[#EDEBE6] bg-white p-6 mb-8">
      <div className="flex items-baseline justify-between mb-1">
        <h2 className="text-lg text-[#1A1917]">Instagram {range.title}</h2>
        <span className="text-[10px] tracking-[0.15em] uppercase text-[#b0a89e]">{connected.length} of {rows.length} clients connected</span>
      </div>
      <div className="flex gap-2 mb-3">
        {RANGES.map((x) => (
          <Link key={x.days} href={`/analytics?range=${x.days}`} className={`px-4 py-1.5 rounded-full text-[11px] tracking-[0.08em] border ${x.days === range.days ? "bg-[#1A1917] text-[#FAFAF8] border-[#1A1917]" : "border-[#EDEBE6] text-[#7a7268] hover:border-[#1A1917]"}`}>{x.label}</Link>
        ))}
      </div>
      <p className="text-xs text-[#7a7268] mb-4">Pulled automatically every night. The last {range.label} compared with the {range.label} before. Longer ranges fill in as nightly pulls build up history.</p>
      {rows.length === 0 ? (
        <p className="text-sm text-[#b0a89e]">No clients yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[10px] tracking-[0.12em] uppercase text-[#b0a89e]">
                <th className="py-2 pr-4 font-normal">Client</th>
                <th className="py-2 pr-4 font-normal">Followers</th>
                <th className="py-2 pr-4 font-normal">Gained ({range.days === 90 ? "3m" : range.days + "d"})</th>
                <th className="py-2 pr-4 font-normal">Reach ({range.days === 90 ? "3m" : range.days + "d"})</th>
                <th className="py-2 pr-4 font-normal">vs before</th>
                <th className="py-2 pr-4 font-normal">Posts</th>
                <th className="py-2 font-normal">Interactions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const d = delta(r.reach, r.prevReach);
                return (
                  <tr key={r.c.id} className="border-t border-[#EDEBE6]">
                    <td className="py-3 pr-4">
                      <Link href={`/clients/${r.c.id}`} className="text-[#1A1917] hover:underline">{r.c.founderName}</Link>
                      <span className="block text-[11px] text-[#b0a89e]">{r.connected ? `@${r.handle ?? ""}` : "Not connected"}</span>
                    </td>
                    {r.connected ? (
                      <>
                        <td className="py-3 pr-4">{r.followers ?? "-"}</td>
                        <td className="py-3 pr-4">{r.gained > 0 ? `+${r.gained}` : r.gained}</td>
                        <td className="py-3 pr-4">{r.reach.toLocaleString()}</td>
                        <td className="py-3 pr-4">{d === null ? "-" : `${d > 0 ? "+" : ""}${d}%`}</td>
                        <td className="py-3 pr-4">{r.posts}</td>
                        <td className="py-3">{r.engagement}</td>
                      </>
                    ) : (
                      <td colSpan={6} className="py-3 text-xs text-[#b0a89e]">Waiting for this client to connect Instagram.</td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
