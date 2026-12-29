import { prisma } from "@/lib/db";
import { MONDAY_STORIES } from "@/lib/seeds/mondayStories";

// Adds every planned story from monday.com to the matching client's content calendar.
// Safe to run again: a story already there (same day and topic) is skipped.
export async function importMondayStories(): Promise<string> {
  const parts: string[] = [];
  for (const group of MONDAY_STORIES) {
    const client = await prisma.clientProfile.findFirst({
      where: { OR: [{ founderName: { contains: group.match, mode: "insensitive" } }, { businessName: { contains: group.match, mode: "insensitive" } }] },
      select: { id: true, founderName: true },
    });
    if (!client) { parts.push(`${group.match}: not in the portal yet`); continue; }
    const have = await prisma.contentPost.findMany({
      where: { clientProfileId: client.id, contentType: "story" },
      select: { postDate: true, topic: true },
    });
    const key = (d: Date, t: string) => `${d.toISOString().slice(0, 10)}|${t.trim().toLowerCase()}`;
    const seen = new Set(have.map((h) => key(h.postDate, h.topic ?? "")));
    const fresh = group.stories.filter((s) => !seen.has(key(new Date(`${s.date}T12:00:00Z`), s.topic)));
    if (fresh.length) {
      await prisma.contentPost.createMany({
        data: fresh.map((s) => ({
          clientProfileId: client.id, month: s.date.slice(0, 7), postDate: new Date(`${s.date}T12:00:00Z`),
          contentType: "story", funnel: "top", topic: s.topic, hook: s.hook, planDetails: s.details || null, createdBy: "founder",
        })),
      });
    }
    parts.push(`${client.founderName}: ${fresh.length} stories added${group.stories.length - fresh.length ? ` (${group.stories.length - fresh.length} already there)` : ""}`);
  }
  return `Stories from monday. ${parts.join(". ")}.`;
}
