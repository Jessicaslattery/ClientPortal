import { prisma } from "@/lib/db";
import { EMILY_JAN_POSTS, EMILY_JAN_STORIES } from "@/lib/seeds/emilyJan";

// Runs once on server start. Puts Emily Gray's January 2027 posts and stories (from monday.com) into her content calendar.
export async function importEmilyJanuary(): Promise<string> {
  const emily = await prisma.clientProfile.findFirst({
    where: { OR: [{ founderName: { contains: "Emily", mode: "insensitive" } }, { businessName: { contains: "Fitness By Em", mode: "insensitive" } }] },
    select: { id: true },
  });
  if (!emily) return "Emily Gray is not in the portal yet.";
  const month = "2027-01";
  const have = await prisma.contentPost.findMany({ where: { clientProfileId: emily.id, month }, select: { topic: true, contentType: true, postDate: true } });
  const key = (t: string | null, c: string | null, d: Date | null) => `${(t ?? "").trim().toLowerCase()}|${c ?? ""}|${d ? d.toISOString().slice(0, 10) : ""}`;
  const seen = new Set(have.map((h) => key(h.topic, h.contentType, h.postDate)));
  const day = (d: string) => new Date(`${d}T12:00:00Z`);
  const posts = EMILY_JAN_POSTS.filter((p) => !seen.has(key(p.topic, p.type, day(p.date))));
  const stories = EMILY_JAN_STORIES.filter((s) => !seen.has(key(s.topic, "story", day(s.date))));
  if (posts.length + stories.length === 0) return `Emily already has all of her January content (${have.length} items). Open Content Planner, Emily Gray, then go to January 2027.`;
  await prisma.contentPost.createMany({
    data: [
      ...posts.map((p) => ({
        clientProfileId: emily.id, month, postDate: day(p.date), contentType: p.type, funnel: p.funnel,
        topic: p.topic, hook: p.hook, pillarTag: p.pillar, inspirationLink: p.link, planDetails: p.details, createdBy: "founder",
      })),
      ...stories.map((s) => ({
        clientProfileId: emily.id, month, postDate: day(s.date), contentType: "story", funnel: "top",
        topic: s.topic, hook: s.hook, planDetails: s.details, createdBy: "founder",
      })),
    ],
  });
  return `Added ${posts.length} posts and ${stories.length} stories to Emily's January 2027. Open Content Planner, Emily Gray, then go to January 2027.`;
}
