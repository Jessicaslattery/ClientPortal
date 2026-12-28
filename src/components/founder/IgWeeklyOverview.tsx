import Link from "next/link";
import { prisma } from "@/lib/db";

const DAY = 24 * 60 * 60 * 1000;

function delta(now: number, prev: number) {
  if (!prev) return null;
  const p = Math.round(((now - prev) / prev) * 100);
  return p;
}

// Instagram numbers for every connected client, last 7 days vs the 7 before.
export async function IgWeeklyOverview() {
  const since = new Date(Date.now() - 14 * DAY);
  const clients = await prisma.clientProfile.findMany({
    where: { isActive: true },
    select: { id: true, founderName: true, businessName: true, smsClientProfile: { select: { id: true, igHandle: true, instagramConnection: { select: { connected: true, igUsername: true, lastSyncAt: true, media: { where: { timestamp: { gte: since } }, select: { timestamp: true, insights: { select: { metric: true, value: true } } } } } }, accountInsights: { where: { date: { gte: since } }, select: { date: true, metric: true, value: true } } } } },
    orderBy: { founderName: "asc" },
  }).catch(() => []);

  const cutoff = Date.now() - 7 * DAY;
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
        <h2 className="text-lg text-[#1A1917]">Instagram this week</h2>
        <span className="text-[10px] tracking-[0.15em] uppercase text-[#b0a89e]">{connected.length} of {rows.length} clients connected</span>
      </div>
      <p className="text-xs text-[#7a7268] mb-4">Pulled automatically every night. Last 7 days compared with the 7 days before.</p>
      {rows.length === 0 ? (
        <p className="text-sm text-[#b0a89e]">No clients yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[10px] tracking-[0.12em] uppercase text-[#b0a89e]">
                <th className="py-2 pr-4 font-normal">Client</th>
                <th className="py-2 pr-4 font-normal">Followers</th>
                <th className="py-2 pr-4 font-normal">Gained (7d)</th>
                <th className="py-2 pr-4 font-normal">Reach (7d)</th>
                <th className="py-2 pr-4 font-normal">vs last week</th>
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
