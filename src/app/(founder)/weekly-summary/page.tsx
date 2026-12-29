import Link from "next/link";
import { requireAuth } from "@/lib/auth";
import { buildWeeklySummary } from "@/lib/weeklySummary";

export const dynamic = "force-dynamic";

const tz = "Australia/Brisbane";
const fmtDay = (d: Date) => d.toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short", timeZone: tz });
const fmtTime = (d: Date) => d.toLocaleString("en-AU", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: tz });

function Card({ title, count, children, empty }: { title: string; count: number; children: React.ReactNode; empty: string }) {
  return (
    <section className="rounded-2xl border border-[#EDEBE6] p-5">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-[10px] tracking-[0.2em] uppercase text-[#7a7268]">{title}</h2>
        <span className={`text-xs px-2 py-0.5 rounded-full ${count > 0 ? "bg-[#F5F2ED] text-[#8C735A]" : "text-[#b0a89e]"}`}>{count}</span>
      </div>
      {count === 0 ? <p className="text-sm text-[#b0a89e]">{empty}</p> : <ul className="space-y-2">{children}</ul>}
    </section>
  );
}

export default async function WeeklySummaryPage() {
  await requireAuth("founder");
  const s = await buildWeeklySummary();
  const link = (id: string | null, text: string) =>
    id ? <Link href={`/clients/${id}`} className="text-[#1A1917] hover:underline">{text}</Link> : <span>{text}</span>;

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="border-b border-[#EDEBE6] pb-6">
        <p className="text-[9px] tracking-[0.22em] uppercase text-[#7a7268] mb-1">Overview</p>
        <h1 className="text-4xl md:text-5xl font-[300] text-[#1A1917]">Weekly Summary</h1>
        <p className="mt-1.5 text-sm text-[#7a7268]">
          The last 7 days across {s.activeClients} active clients. A copy is emailed to you every Monday morning.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <Card title="Haven't checked in" count={s.missingCheckIn.length} empty="Everyone has checked in this week.">
          {s.missingCheckIn.map((c) => (
            <li key={c.clientId} className="text-sm">{link(c.clientId, c.name)} <span className="text-xs text-[#b0a89e]">{c.detail}</span></li>
          ))}
        </Card>
        <Card title="Unread messages" count={s.unreadMessages.length} empty="Your inbox is clear.">
          {s.unreadMessages.map((u) => (
            <li key={u.clientId} className="text-sm flex justify-between">
              <Link href={`/inbox?client=${u.clientId}`} className="hover:underline">{u.name}</Link>
              <span className="text-xs text-[#8C735A]">{u.count} unread</span>
            </li>
          ))}
        </Card>
        <Card title="Overdue tasks" count={s.overdueTasks.length} empty="Nothing overdue.">
          {s.overdueTasks.slice(0, 10).map((t, i) => (
            <li key={i} className="text-sm">
              {link(t.clientId, t.name)}: {t.title}
              <span className="text-xs text-[#9B2335]"> due {fmtDay(t.due)}</span>
            </li>
          ))}
        </Card>
        <Card title="Calls in the next 7 days" count={s.callsThisWeek.length} empty="No calls booked this week.">
          {s.callsThisWeek.map((c, i) => (
            <li key={i} className="text-sm">{link(c.clientId, c.name)} <span className="text-xs text-[#7a7268]">{fmtTime(c.at)}</span></li>
          ))}
        </Card>
        <Card title="Client wins this week" count={s.winsThisWeek.length} empty="No new wins logged yet.">
          {s.winsThisWeek.map((w, i) => (
            <li key={i} className="text-sm">{link(w.clientId, w.name)}: {w.title}</li>
          ))}
        </Card>
        <Card title="Gone quiet (2 weeks)" count={s.quietClients.length} empty="Nobody has gone quiet.">
          {s.quietClients.map((c) => (
            <li key={c.clientId} className="text-sm">{link(c.clientId, c.name)} <span className="text-xs text-[#b0a89e]">{c.detail}</span></li>
          ))}
        </Card>
      </div>
    </div>
  );
}
