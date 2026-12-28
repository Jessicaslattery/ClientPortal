import Link from "next/link";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { markAllNotificationsReadAction, markNotificationReadAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function NotificationsPage() {
  await requireAuth(["founder", "staff"]);
  const items = await prisma.notification.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
  const unread = items.filter((n) => !n.readAt).length;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-[300] tracking-tight text-[#1A1917]">Notifications</h1>
          <p className="mt-1 text-sm text-[#7a7268]">What your clients have done: questionnaires, Instagram, calls booked. Mark as read to remove one.</p>
        </div>
        {unread > 0 && (
          <form action={markAllNotificationsReadAction}>
            <button className="px-3 py-1.5 rounded-xl border border-[#EDEBE6] text-xs text-[#1A1917] hover:border-[#C8B89A]">Mark all as read</button>
          </form>
        )}
      </div>
      {items.length === 0 && <p className="text-sm text-[#7a7268]">Nothing yet. You will see client activity here.</p>}
      <div className="space-y-2">
        {items.map((n) => (
          <div key={n.id} className={`rounded-xl border p-4 flex items-start gap-3 ${n.readAt ? "border-[#EDEBE6]" : "border-[#1A1917]/30 bg-[#FAFAF8]"}`}>
            <span className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${n.readAt ? "bg-transparent" : "bg-[#9B2335]"}`} />
            <div className="flex-1 min-w-0">
              <p className="text-sm text-[#1A1917]">{n.title}</p>
              {n.body && <p className="text-xs text-[#7a7268] mt-0.5">{n.body}</p>}
              <p className="text-[10px] text-[#b0a89e] mt-1">
                {n.createdAt.toLocaleString("en-AU", { timeZone: "Australia/Brisbane", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}
              </p>
            </div>
            <div className="flex flex-col items-end gap-2 shrink-0">
              {n.link && <Link href={n.link} className="text-xs text-[#1A1917] underline">Open</Link>}
              {!n.readAt && (
                <form action={markNotificationReadAction.bind(null, n.id)}>
                  <button className="px-3 py-1.5 rounded-xl bg-[#1A1917] text-[#FAFAF8] text-[11px] tracking-[0.04em] hover:bg-[#2C2520]">✓ Mark as read</button>
                </form>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
