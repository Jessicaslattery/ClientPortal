import { prisma } from "@/lib/db";
import { sendNotificationEmail } from "@/lib/email";
import { sendPushToUsers } from "@/lib/push";

const appUrl = () => process.env.APP_URL ?? "";

function preview(text: string, n = 240) {
  const t = text.replace(/\s+/g, " ").trim();
  return t.length > n ? t.slice(0, n) + "…" : t;
}

async function safe(fn: () => Promise<unknown>) {
  try {
    await fn();
  } catch (err) {
    console.error("Notification failed:", err);
  }
}

/** Email the client when the founder sends them something. Never throws. */
export async function notifyClientOfMessage(clientProfileId: string, content: string) {
  await safe(async () => {
    const c = await prisma.clientProfile.findUnique({
      where: { id: clientProfileId },
      select: { email: true, founderName: true, package: true },
    });
    if (!c?.email) return;
    const path = c.package === "sms" ? "/social/messages" : "/messages";
    const u = await prisma.user.findUnique({ where: { email: c.email }, select: { id: true } });
    if (u) await sendPushToUsers([u.id], "Jess", preview(content, 160), path);
    await sendNotificationEmail({
      to: c.email,
      subject: "New message from Jess",
      heading: `Hi ${c.founderName.split(" ")[0]},`,
      body: `You have a new message in your portal:\n\n${preview(content)}`,
      ctaLabel: "Open your portal",
      ctaUrl: `${appUrl()}${path}`,
    });
  });
}

/** Email the founder when a client sends a message. Never throws. */
export async function notifyFounderOfMessage(clientProfileId: string, content: string) {
  await safe(async () => {
    const [c, founders] = await Promise.all([
      prisma.clientProfile.findUnique({ where: { id: clientProfileId }, select: { businessName: true, founderName: true } }),
      prisma.user.findMany({ where: { role: "founder" }, select: { email: true } }),
    ]);
    if (!c) return;
    const fu = await prisma.user.findMany({ where: { role: "founder" }, select: { id: true } });
    await sendPushToUsers(fu.map((x) => x.id), c.founderName, preview(content, 160), "/inbox");
    for (const f of founders) {
      await sendNotificationEmail({
        to: f.email,
        subject: `New message from ${c.businessName}`,
        heading: `${c.founderName} sent you a message`,
        body: preview(content),
        ctaLabel: "Open inbox",
        ctaUrl: `${appUrl()}/inbox`,
      });
    }
  });
}

/** Email the client about a new task from the founder. Never throws. */
export async function notifyClientOfTask(clientProfileId: string, title: string) {
  await safe(async () => {
    const c = await prisma.clientProfile.findUnique({
      where: { id: clientProfileId },
      select: { email: true, founderName: true, package: true },
    });
    if (!c?.email) return;
    const path = c.package === "sms" ? "/social/tasks" : "/tasks";
    const u = await prisma.user.findUnique({ where: { email: c.email }, select: { id: true } });
    if (u) await sendPushToUsers([u.id], "New task from Jess", preview(title, 160), path);
    await sendNotificationEmail({
      to: c.email,
      subject: "New task in your portal",
      heading: `Hi ${c.founderName.split(" ")[0]},`,
      body: `Jess added a task for you:\n\n${preview(title)}`,
      ctaLabel: "View your tasks",
      ctaUrl: `${appUrl()}${path}`,
    });
  });
}

/** True when the sender has no earlier unread messages in the thread, so we email once per burst. */
export async function isFirstUnread(clientProfileId: string, senderRole: "client" | "founder") {
  const n = await prisma.message.count({ where: { clientProfileId, senderRole, read: false } });
  return n === 0;
}
