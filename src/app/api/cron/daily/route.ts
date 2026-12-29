import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { syncAllConnections } from "@/lib/instagramSync";
import { notifyClientOfMessage } from "@/lib/notify";
import { sendClientReminders, sendFounderWeeklySummary } from "@/lib/clientReminders";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// Runs once a day from Vercel Cron (see vercel.json). Vercel sends "Authorization: Bearer $CRON_SECRET".
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Keep the database layout up to date overnight (does nothing when it is already current).
  try { const { syncSchemaOnce } = await import("@/instrumentation"); await syncSchemaOnce(); } catch { /* reported by Check database */ }

  const founder = await prisma.user.findFirst({ where: { role: "founder" }, select: { id: true } });
  const summary = { scheduledSent: 0, remindersSent: 0, nudgesSent: 0, weeklySummary: false, instagram: 0, errors: [] as string[] };

  // 1. Scheduled direct messages that are due
  if (founder) {
    const due = await prisma.scheduledMessage.findMany({
      where: { sent: false, scheduledFor: { lte: new Date() }, type: "direct_message" },
    });
    for (const m of due) {
      try {
        await prisma.message.create({
          data: { clientProfileId: m.clientProfileId, senderId: founder.id, senderRole: "founder", content: m.content },
        });
        await prisma.scheduledMessage.update({ where: { id: m.id }, data: { sent: true, sentAt: new Date() } });
        await notifyClientOfMessage(m.clientProfileId, m.content);
        summary.scheduledSent++;
      } catch (e) {
        summary.errors.push(`scheduled ${m.id}: ${String(e)}`);
      }
    }

    // 2. Weekly reminder templates whose day is today (Brisbane time)
    const today = DAYS[new Date(new Date().toLocaleString("en-US", { timeZone: "Australia/Brisbane" })).getDay()];
    const templates = await prisma.reminderTemplate.findMany({ where: { active: true, dayOfWeek: today } });
    const sixDaysAgo = new Date(Date.now() - 6 * 86400_000);
    for (const t of templates) {
      const where =
        t.audience === "consulting" ? { isActive: true, package: "consulting" }
        : t.audience === "sms" ? { isActive: true, package: "sms" }
        : { isActive: true };
      const clients = await prisma.clientProfile.findMany({ where, select: { id: true, founderName: true } });
      for (const c of clients) {
        try {
          const already = await prisma.reminderSent.findFirst({
            where: { reminderTemplateId: t.id, clientProfileId: c.id, sentAt: { gte: sixDaysAgo } },
          });
          if (already) continue;
          const text = t.message.replace(/\{firstName\}/g, c.founderName.split(" ")[0]);
          await prisma.message.create({
            data: { clientProfileId: c.id, senderId: founder.id, senderRole: "founder", content: text },
          });
          await prisma.reminderSent.create({ data: { reminderTemplateId: t.id, clientProfileId: c.id, status: "sent" } });
          await notifyClientOfMessage(c.id, text);
          summary.remindersSent++;
        } catch (e) {
          summary.errors.push(`reminder ${t.id}/${c.id}: ${String(e)}`);
        }
      }
    }
  }

  // 3. Instagram analytics for every connected client
  try {
    const results = await syncAllConnections();
    summary.instagram = results.filter((r) => !r.error).length;
    for (const r of results) if (r.error) summary.errors.push(`instagram: ${r.error}`);
  } catch (e) {
    summary.errors.push(`instagram: ${String(e)}`);
  }

  // 4. Friendly nudges to clients (check-in, tasks due, call tomorrow)
  try {
    const r = await sendClientReminders();
    summary.nudgesSent = r.sent;
    summary.errors.push(...r.errors);
  } catch (e) {
    summary.errors.push(`nudges: ${String(e)}`);
  }

  // 5. Monday weekly summary for the founder
  try {
    summary.weeklySummary = await sendFounderWeeklySummary();
  } catch (e) {
    summary.errors.push(`weekly summary: ${String(e)}`);
  }

  return NextResponse.json(summary);
}
