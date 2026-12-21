import { prisma } from "@/lib/db";

// Records something a client did, for the founder's Activity tab. Never throws.
// dedupeMinutes: skip if the same summary was already logged that recently (used for sign-ins).
export async function logActivity(clientProfileId: string | null | undefined, summary: string, dedupeMinutes = 0) {
  if (!clientProfileId) return;
  try {
    if (dedupeMinutes > 0) {
      const since = new Date(Date.now() - dedupeMinutes * 60 * 1000);
      const dup = await prisma.activityLog.findFirst({ where: { clientProfileId, summary, createdAt: { gte: since } }, select: { id: true } });
      if (dup) return;
    }
    await prisma.activityLog.create({ data: { clientProfileId, summary: summary.slice(0, 300) } });
  } catch (e) {
    console.error("logActivity failed:", e);
  }
}
