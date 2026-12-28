import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { RoadmapQuarters } from "@/components/RoadmapQuarters";
import { parseRoadmap } from "@/lib/roadmap";
import { saveMyRoadmapAction } from "./actions";

export default async function RoadmapPage() {
  const session = await requireAuth("client");
  if (!session.clientProfileId) redirect("/login");

  const roadmap = await prisma.clientRoadmap.findFirst({
    where: { clientProfileId: session.clientProfileId, status: "active" },
    orderBy: { createdAt: "desc" },
  });

  if (!roadmap) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-4xl font-[200] text-[#1A1917]">Roadmap</h1>
          <p className="mt-1.5 text-sm text-[#7a7268]">Your personalised business plan, quarter by quarter</p>
        </div>
        <div className="rounded-2xl border border-[#EDEBE6] px-8 py-16 text-center">
          <p className="text-2xl font-[200] text-[#1A1917]">Roadmap coming soon</p>
          <p className="mt-2 text-sm text-[#7a7268]">Jess will build your roadmap in your first session. It will appear here, split into Q1 to Q4.</p>
        </div>
      </div>
    );
  }

  const parsed = parseRoadmap(roadmap);
  const start = new Date(roadmap.startDate);

  return (
    <div className="space-y-8 pb-16">
      <div>
        <h1 className="text-4xl font-[200] text-[#1A1917]">{roadmap.title}</h1>
        <p className="mt-1.5 text-sm text-[#7a7268]">Open a quarter to see each month and week. You can edit anything and press Save.</p>
      </div>
      <RoadmapQuarters
        initialMonths={parsed.months}
        initialWeeks={parsed.weeks}
        title={roadmap.title}
        startDate={start.toISOString().slice(0, 10)}
        onSave={saveMyRoadmapAction}
      />
    </div>
  );
}
