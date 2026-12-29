import { prisma } from "@/lib/db";

export type SummaryItem = { clientId: string; name: string; detail?: string };
export type WeeklySummary = {
  generatedAt: Date;
  activeClients: number;
  missingCheckIn: SummaryItem[];
  unreadMessages: { clientId: string; name: string; count: number }[];
  overdueTasks: { clientId: string | null; name: string; title: string; assignedTo: string; due: Date }[];
  callsThisWeek: { clientId: string; name: string; title: string; at: Date }[];
  winsThisWeek: { clientId: string; name: string; title: string }[];
  quietClients: SummaryItem[];
};

const DAY = 86400_000;

// A snapshot of the last 7 days (and next 7 days for calls) across all active clients.
export async function buildWeeklySummary(): Promise<WeeklySummary> {
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * DAY);
  const twoWeeksAgo = new Date(now.getTime() - 14 * DAY);
  const weekAhead = new Date(now.getTime() + 7 * DAY);

  const clients = await prisma.clientProfile.findMany({
    where: { isActive: true },
    select: { id: true, founderName: true, businessName: true, createdAt: true },
    orderBy: { founderName: "asc" },
  });
  const ids = clients.map((c) => c.id);
  const nameOf = new Map(clients.map((c) => [c.id, c.founderName]));

  const [recentCheckIns, olderCheckIns, unread, overdue, calls, wins, recentClientMsgs] = await Promise.all([
    prisma.checkIn.findMany({ where: { clientProfileId: { in: ids }, createdAt: { gte: weekAgo } }, select: { clientProfileId: true } }),
    prisma.checkIn.findMany({ where: { clientProfileId: { in: ids }, createdAt: { gte: twoWeeksAgo } }, select: { clientProfileId: true } }),
    prisma.message.groupBy({ by: ["clientProfileId"], where: { clientProfileId: { in: ids }, senderRole: "client", read: false }, _count: { _all: true } }),
    prisma.task.findMany({
      where: { completed: false, dueDate: { lt: now }, OR: [{ clientProfileId: { in: ids } }, { clientProfileId: null }] },
      select: { clientProfileId: true, title: true, assignedTo: true, dueDate: true },
      orderBy: { dueDate: "asc" },
      take: 30,
    }),
    prisma.call.findMany({
      where: { clientProfileId: { in: ids }, scheduledAt: { gte: now, lte: weekAhead }, completedAt: null },
      select: { clientProfileId: true, title: true, scheduledAt: true },
      orderBy: { scheduledAt: "asc" },
    }),
    prisma.clientWin.findMany({ where: { clientProfileId: { in: ids }, createdAt: { gte: weekAgo } }, select: { clientProfileId: true, title: true } }),
    prisma.message.findMany({ where: { clientProfileId: { in: ids }, senderRole: "client", createdAt: { gte: twoWeeksAgo } }, select: { clientProfileId: true } }),
  ]);

  const recent = new Set(recentCheckIns.map((c) => c.clientProfileId));
  const older = new Set(olderCheckIns.map((c) => c.clientProfileId));
  const messaged = new Set(recentClientMsgs.map((m) => m.clientProfileId));

  // Clients who joined in the last week have not had a chance to check in yet.
  const settled = clients.filter((c) => now.getTime() - c.createdAt.getTime() > 7 * DAY);

  return {
    generatedAt: now,
    activeClients: clients.length,
    missingCheckIn: settled.filter((c) => !recent.has(c.id)).map((c) => ({ clientId: c.id, name: c.founderName, detail: c.businessName })),
    unreadMessages: unread
      .map((u) => ({ clientId: u.clientProfileId, name: nameOf.get(u.clientProfileId) ?? "Client", count: u._count._all }))
      .sort((a, b) => b.count - a.count),
    overdueTasks: overdue.map((t) => ({
      clientId: t.clientProfileId,
      name: t.clientProfileId ? nameOf.get(t.clientProfileId) ?? "Client" : "You",
      title: t.title,
      assignedTo: t.assignedTo,
      due: t.dueDate!,
    })),
    callsThisWeek: calls.map((c) => ({ clientId: c.clientProfileId, name: nameOf.get(c.clientProfileId) ?? "Client", title: c.title, at: c.scheduledAt })),
    winsThisWeek: wins.map((w) => ({ clientId: w.clientProfileId, name: nameOf.get(w.clientProfileId) ?? "Client", title: w.title })),
    quietClients: settled
      .filter((c) => !older.has(c.id) && !messaged.has(c.id))
      .map((c) => ({ clientId: c.id, name: c.founderName, detail: c.businessName })),
  };
}

const fmtDay = (d: Date) => d.toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short", timeZone: "Australia/Brisbane" });
const fmtTime = (d: Date) => d.toLocaleString("en-AU", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Australia/Brisbane" });

// Plain text for the Monday email.
export function summaryToText(s: WeeklySummary): string {
  const lines: string[] = [];
  const section = (title: string, rows: string[], empty: string) => {
    lines.push(title.toUpperCase());
    lines.push(rows.length ? rows.map((r) => `- ${r}`).join("\n") : empty);
    lines.push("");
  };
  lines.push(`You have ${s.activeClients} active clients.`, "");
  section("Haven't checked in this week", s.missingCheckIn.map((c) => c.name), "Everyone has checked in.");
  section("Unread messages", s.unreadMessages.map((u) => `${u.name} (${u.count})`), "Inbox is clear.");
  section("Overdue tasks", s.overdueTasks.slice(0, 10).map((t) => `${t.name}: ${t.title} (due ${fmtDay(t.due)})`), "Nothing overdue.");
  section("Calls in the next 7 days", s.callsThisWeek.map((c) => `${c.name}: ${fmtTime(c.at)}`), "No calls booked.");
  section("Client wins this week", s.winsThisWeek.map((w) => `${w.name}: ${w.title}`), "No new wins logged.");
  section("Gone quiet (2 weeks, no check-in or message)", s.quietClients.map((c) => c.name), "Nobody has gone quiet.");
  return lines.join("\n").trim();
}
