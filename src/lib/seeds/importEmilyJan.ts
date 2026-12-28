import { prisma } from "@/lib/db";
import { EMILY_JAN_POSTS, EMILY_JAN_STORIES } from "@/lib/seeds/emilyJan";

// Runs once on server start. Puts Emily Gray's January 2027 posts and stories (from monday.com) into her content calendar.
export async function importEmilyJanuary(): Promise<string> {
  const emily = await prisma.clientProfile.findFirst({ where: { founderName: { equals: "Emily Gray", mode: "insensitive" } }, select: { id: true } });
  if (!emily) return "Emily Gray is not in the portal yet.";
  const month = "2027-01";
  const existing = await prisma.contentPost.count({ where: { clientProfileId: emily.id, month } });
  if (existing > 0) return `Emily already has ${existing} items in January, so nothing was added.`;
  {
    const day = (d: string) => new Date(`${d}T12:00:00Z`);
    await prisma.contentPost.createMany({
      data: [
        ...EMILY_JAN_POSTS.map((p) => ({
          clientProfileId: emily.id, month, postDate: day(p.date), contentType: p.type, funnel: p.funnel,
          topic: p.topic, hook: p.hook, pillarTag: p.pillar, inspirationLink: p.link, planDetails: p.details, createdBy: "founder",
        })),
        ...EMILY_JAN_STORIES.map((s) => ({
          clientProfileId: emily.id, month, postDate: day(s.date), contentType: "story", funnel: "top",
          topic: s.topic, hook: s.hook, planDetails: s.details, createdBy: "founder",
        })),
      ],
    });
  }
  return `Added ${EMILY_JAN_POSTS.length} posts and ${EMILY_JAN_STORIES.length} stories to Emily's January.`;
}
