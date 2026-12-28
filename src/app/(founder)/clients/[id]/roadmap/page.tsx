import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";
import { RoadmapQuarters } from "@/components/RoadmapQuarters";
import { RoadmapPublish } from "@/components/founder/RoadmapPublish";
import { parseRoadmap } from "@/lib/roadmap";
import { saveRoadmapDataAction } from "./actions";

export default async function ClientRoadmapPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAuth("founder");
  const { id } = await params;

  const client = await prisma.clientProfile.findUnique({
    where: { id },
    select: { id: true, founderName: true, businessName: true, startDate: true },
  });
  if (!client) notFound();

  const roadmap = await prisma.clientRoadmap.findFirst({
    where: { clientProfileId: id },
    orderBy: { createdAt: "desc" },
  });
  const parsed = parseRoadmap(roadmap);

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-3 mb-1">
          <Link href="/clients" className="text-xs text-[#b0a89e] hover:text-[#7a7268] transition-colors">Clients</Link>
          <span className="text-[#EDEBE6]">/</span>
          <Link href={`/clients/${id}`} className="text-xs text-[#b0a89e] hover:text-[#7a7268] transition-colors">{client.founderName}</Link>
          <span className="text-[#EDEBE6]">/</span>
          <span className="text-xs text-[#7a7268]">Roadmap</span>
        </div>
        <h1 className="text-4xl font-[300] tracking-tight text-[#1A1917] mt-1">
          Roadmap
        </h1>
        <p className="mt-1 text-sm text-[#7a7268]">{client.founderName} · {client.businessName}</p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[#7a7268]">Open a quarter to fill in each month and week. Publish it when it is ready and the client can see and edit it too.</p>
        <RoadmapPublish clientId={id} published={roadmap?.status === "active"} exists={!!roadmap} />
      </div>

      <RoadmapQuarters
        initialMonths={parsed.months}
        initialWeeks={parsed.weeks}
        title={roadmap?.title ?? "Roadmap"}
        startDate={(roadmap?.startDate ? new Date(roadmap.startDate) : new Date(client.startDate)).toISOString().slice(0, 10)}
        editMeta
        onSave={saveRoadmapDataAction.bind(null, id)}
      />
    </div>
  );
}
