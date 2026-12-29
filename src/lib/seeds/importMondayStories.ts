import { prisma } from "@/lib/db";
import { MONDAY_STORIES } from "@/lib/seeds/mondayStories";

// Adds every planned story from monday.com to the matching client's calendar, with the outline text
// from the monday update. Safe to run again: stories already there are skipped, and an existing story
// that is missing its outline gets it filled in.
export async function importMondayStories(): Promise<string> {
  const parts: string[] = [];
  const key = (d: Date, t: string) => `${d.toISOString().slice(0, 10)}|${t.trim().toLowerCase()}`;
  for (const group of MONDAY_STORIES) {
    const client = await prisma.clientProfile.findFirst({
      where: { OR: [{ founderName: { contains: group.match, mode: "insensitive" } }, { businessName: { contains: group.match, mode: "insensitive" } }] },
      select: { id: true, founderName: true },
    });
    if (!client) { parts.push(`${group.match}: not in the portal yet`); continue; }
    const have = await prisma.contentPost.findMany({
      where: { clientProfileId: client.id, contentType: "story" },
      select: { id: true, postDate: true, topic: true, planDetails: true },
    });
    const existing = new Map(have.map((h) => [key(h.postDate, h.topic ?? ""), h]));
    const detailsOf = (s: (typeof group.stories)[number]) => [s.details, s.outline].filter(Boolean).join("\n\n") || null;
    const fresh: typeof group.stories = [];
    let filled = 0;
    for (const s of group.stories) {
      const found = existing.get(key(new Date(`${s.date}T12:00:00Z`), s.topic));
      if (!found) { fresh.push(s); continue; }
      const next = detailsOf(s);
      if (next && (found.planDetails ?? "").length < next.length) {
        await prisma.contentPost.update({ where: { id: found.id }, data: { planDetails: next } });
        filled++;
      }
    }
    if (fresh.length) {
      await prisma.contentPost.createMany({
        data: fresh.map((s) => ({
          clientProfileId: client.id, month: s.date.slice(0, 7), postDate: new Date(`${s.date}T12:00:00Z`),
          contentType: "story", funnel: "top", topic: s.topic, hook: s.hook, planDetails: detailsOf(s), createdBy: "founder",
        })),
      });
    }
    parts.push(`${client.founderName}: ${fresh.length} stories added${filled ? `, ${filled} outlines filled in` : ""}`);
  }
  return `Stories from monday. ${parts.join(". ")}.`;
}
