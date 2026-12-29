import { prisma } from "@/lib/db";
import { sendNotificationEmail } from "@/lib/email";
import { sendPushToUsers } from "@/lib/push";
import { currentWeekStart } from "@/lib/week";
import { buildWeeklySummary, summaryToText } from "@/lib/weeklySummary";

const HOUR = 3600_000;
const appUrl = () => process.env.APP_URL ?? "";
const brisbaneDate = (d = new Date()) => new Date(d.getTime() + 10 * HOUR).toISOString().slice(0, 10);
const brisbaneDow = (d = new Date()) => new Date(d.getTime() + 10 * HOUR).getUTCDay(); // 0 Sunday

async function once(key: string): Promise<boolean> {
  const exists = await prisma.appContent.findUnique({ where: { key } });
  if (exists) return false;
  await prisma.appContent.create({ data: { key, value: "sent" } });
  return true;
}

// At most one friendly reminder per client per day: missing check-in (Thu and Fri), tasks due soon or overdue, a call tomorrow.
export async function sendClientReminders(): Promise<{ sent: number; errors: string[] }> {
  const out = { sent: 0, errors: [] as string[] };
  const now = new Date();
  const today = brisbaneDate(now);
  const dow = brisbaneDow(now);
  const weekStart = currentWeekStart(now);

  const clients = await prisma.clientProfile.findMany({
    where: { isActive: true },
    select: { id: true, founderName: true, email: true, package: true, hiddenTabs: true, createdAt: true },
  });

  for (const c of clients) {
    try {
      if (!c.email) continue;
      const lines: string[] = [];
      let path = c.package === "sms" ? "/social/overview" : "/home";

      // Check-in nudge on Thursday and Friday if this week's is not in yet
      if ((dow === 4 || dow === 5) && !c.hiddenTabs.includes("check-in") && now.getTime() - c.createdAt.getTime() > 7 * 24 * HOUR) {
        const done = await prisma.checkIn.count({ where: { clientProfileId: c.id, createdAt: { gte: weekStart } } });
        if (done === 0) {
          lines.push("Your weekly check-in is waiting. It only takes a few minutes and helps us make the most of your next call.");
          path = c.package === "sms" ? "/social/check-in" : "/check-in";
        }
      }

      // Tasks due within a day and anything overdue
      const tasks = await prisma.task.findMany({
        where: { clientProfileId: c.id, assignedTo: "client", completed: false, dueDate: { not: null, lt: new Date(now.getTime() + 36 * HOUR), gt: new Date(now.getTime() - 14 * 24 * HOUR) } },
        select: { title: true, dueDate: true },
        orderBy: { dueDate: "asc" },
      });
      if (tasks.length > 0) {
        const overdue = tasks.filter((t) => t.dueDate! < now).length;
        const soon = tasks.length - overdue;
        const parts: string[] = [];
        if (soon > 0) parts.push(`${soon} task${soon === 1 ? "" : "s"} due soon`);
        if (overdue > 0) parts.push(`${overdue} overdue`);
        lines.push(`You have ${parts.join(" and ")}. Next up: ${tasks[0].title}.`);
        if (lines.length === 1) path = c.package === "sms" ? "/social/tasks" : "/tasks";
      }

      // A call in the next day
      const call = await prisma.call.findFirst({
        where: { clientProfileId: c.id, completedAt: null, scheduledAt: { gte: now, lt: new Date(now.getTime() + 36 * HOUR) } },
        orderBy: { scheduledAt: "asc" },
        select: { title: true, scheduledAt: true, meetUrl: true },
      });
      if (call) {
        const when = call.scheduledAt.toLocaleString("en-AU", { weekday: "long", hour: "numeric", minute: "2-digit", timeZone: "Australia/Brisbane" });
        lines.unshift(`Your call with Jess is ${when}.${call.meetUrl ? ` Join here: ${call.meetUrl}` : ""}`);
      }

      if (lines.length === 0) continue;
      if (!(await once(`client-reminder:${c.id}:${today}`))) continue;

      const first = c.founderName.split(" ")[0];
      const user = await prisma.user.findUnique({ where: { email: c.email }, select: { id: true } });
      if (user) await sendPushToUsers([user.id], "A little nudge from Jess", lines[0].slice(0, 160), path);
      await sendNotificationEmail({
        to: c.email,
        subject: "A quick reminder from your portal",
        heading: `Hi ${first},`,
        body: lines.join("\n\n"),
        ctaLabel: "Open your portal",
        ctaUrl: `${appUrl()}${path}`,
      });
      out.sent++;
    } catch (e) {
      out.errors.push(`reminder ${c.id}: ${String(e)}`);
    }
  }
  return out;
}

// Monday morning (Brisbane): email and push the founder their weekly summary.
export async function sendFounderWeeklySummary(): Promise<boolean> {
  if (brisbaneDow() !== 1) return false;
  if (!(await once(`weekly-summary:${brisbaneDate()}`))) return false;
  const [summary, founders] = await Promise.all([
    buildWeeklySummary(),
    prisma.user.findMany({ where: { role: "founder" }, select: { id: true, email: true } }),
  ]);
  const attention = summary.missingCheckIn.length + summary.unreadMessages.length + summary.overdueTasks.length;
  await sendPushToUsers(founders.map((f) => f.id), "Your weekly summary", `${attention} thing${attention === 1 ? "" : "s"} need a look this week.`, "/weekly-summary");
  for (const f of founders) {
    await sendNotificationEmail({
      to: f.email,
      subject: "Your weekly summary",
      heading: "Good morning, here is your week",
      body: summaryToText(summary),
      ctaLabel: "Open weekly summary",
      ctaUrl: `${appUrl()}/weekly-summary`,
    });
  }
  return true;
}
