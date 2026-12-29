import { prisma } from "@/lib/db";

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

// Every story planned for the client, by month, newest month first.
export async function StoryOutlinesList({ clientProfileId }: { clientProfileId: string }) {
  const stories = await prisma.contentPost.findMany({
    where: { clientProfileId, contentType: "story" },
    orderBy: { postDate: "asc" },
    select: { id: true, month: true, postDate: true, topic: true, planDetails: true, status: true },
  });
  const byMonth = new Map<string, typeof stories>();
  for (const s of stories) {
    if (!byMonth.has(s.month)) byMonth.set(s.month, []);
    byMonth.get(s.month)!.push(s);
  }
  const months = [...byMonth.keys()].sort().reverse();
  return (
    <div id="story-outlines" className="space-y-6 scroll-mt-6">
      <div>
        <h2 className="text-2xl font-[200] text-[#1A1917]">Story outlines</h2>
        <p className="text-xs text-[#7a7268] mt-1">Every story planned for you, day by day.</p>
      </div>
      {months.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#EDEBE6] p-8 text-center text-sm text-[#b0a89e]">No stories planned yet.</div>
      ) : (
        months.map((m) => {
          const [y, mm] = m.split("-").map(Number);
          return (
            <div key={m} className="rounded-2xl border border-[#EDEBE6] bg-white overflow-hidden">
              <p className="px-5 py-3 border-b border-[#EDEBE6] bg-[#FAFAF8] text-[10px] tracking-[0.15em] uppercase text-[#7a7268]">
                {MONTHS[mm - 1]} {y} · {byMonth.get(m)!.length} stories
              </p>
              <ul className="divide-y divide-[#EDEBE6]">
                {byMonth.get(m)!.map((s) => (
                  <li key={s.id} className="px-5 py-4 flex gap-4">
                    <div className="w-14 shrink-0 text-center">
                      <p className="text-[10px] uppercase text-[#b0a89e]">{s.postDate.toLocaleDateString("en-AU", { weekday: "short", timeZone: "UTC" })}</p>
                      <p className="text-lg font-[300] text-[#1A1917] leading-none">{s.postDate.getUTCDate()}</p>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-[#1A1917]">{s.topic || "Story"}</p>
                      {s.planDetails && <p className="text-xs text-[#7a7268] mt-1 whitespace-pre-wrap leading-5">{s.planDetails}</p>}
                    </div>
                    {s.status === "complete" && <span className="text-[10px] text-[#2D6A4F] shrink-0">Posted</span>}
                  </li>
                ))}
              </ul>
            </div>
          );
        })
      )}
    </div>
  );
}
