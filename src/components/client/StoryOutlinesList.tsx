import { prisma } from "@/lib/db";
import { StoryOutlinesBrowser } from "@/components/client/StoryOutlinesBrowser";

// Every story planned for the client: month picker, calendar, and an outline that drops down for each story.
export async function StoryOutlinesList({ clientProfileId }: { clientProfileId: string }) {
  const stories = await prisma.contentPost.findMany({
    where: { clientProfileId, contentType: "story" },
    orderBy: { postDate: "asc" },
    select: { id: true, month: true, postDate: true, topic: true, planDetails: true, status: true },
  });
  if (stories.length === 0) {
    return <div className="rounded-2xl border border-dashed border-[#EDEBE6] p-8 text-center text-sm text-[#b0a89e]">No stories planned yet.</div>;
  }
  const rows = stories.map((s) => ({
    id: s.id, month: s.month, date: s.postDate.toISOString().slice(0, 10),
    topic: s.topic ?? "", details: s.planDetails ?? "", posted: s.status === "complete",
  }));
  const now = new Date().toISOString().slice(0, 7);
  const months = [...new Set(rows.map((r) => r.month))].sort();
  const initialMonth = months.includes(now) ? now : (months.find((m) => m > now) ?? months[months.length - 1]);
  return <StoryOutlinesBrowser stories={rows} initialMonth={initialMonth} />;
}
