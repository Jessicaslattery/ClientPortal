import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Link from "next/link";

function initials(name: string) {
  return name.split(" ").slice(0, 2).map((n) => n[0]).join("").toUpperCase();
}

function phaseProgress(roadmap: { phase1Focus?: string | null; phase2Focus?: string | null; phase3Focus?: string | null }) {
  const filled = [roadmap.phase1Focus, roadmap.phase2Focus, roadmap.phase3Focus].filter(Boolean).length;
  return Math.round((filled / 3) * 100);
}

export default async function RoadmapPage() {
  await requireAuth("founder");

  const now = new Date();
  const dateLabel = now
    .toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "long" })
    .toUpperCase();

  const clients = await prisma.clientProfile.findMany({
    select: {
      id: true,
      founderName: true,
      businessName: true,
      roadmaps: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: {
          id: true,
          title: true,
          status: true,
          startDate: true,
          phase1Focus: true,
          phase2Focus: true,
          phase3Focus: true,
        },
      },
    },
    orderBy: { founderName: "asc" },
  });

  const withRoadmap = clients.filter((c) => c.roadmaps.length > 0);
  const withoutRoadmap = clients.filter((c) => c.roadmaps.length === 0);

  return (
    <div className="max-w-4xl space-y-10">
      {/* Header */}
      <div className="flex items-end justify-between border-b border-[#EDEBE6] pb-6">
        <div>
          <p className="text-[9px] tracking-[0.22em] text-[#7a7268] mb-1">{dateLabel}</p>
          <h1 className="text-5xl font-[300] text-[#1A1917]">90 Day Roadmap</h1>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Active roadmaps", value: withRoadmap.length, color: "text-[#2D6A4F]" },
          { label: "Need roadmap", value: withoutRoadmap.length, color: withoutRoadmap.length > 0 ? "text-[#9B2335]" : "text-[#1A1917]" },
          { label: "Total clients", value: clients.length, color: "text-[#1A1917]" },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-[#EDEBE6] bg-white p-5">
            <p className="text-[10px] tracking-[0.12em] uppercase text-[#b0a89e] mb-1">{s.label}</p>
            <p className={`text-5xl font-[300] my-2 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Clients with roadmaps */}
      <div className="rounded-2xl border border-[#EDEBE6] overflow-hidden">
        <div className="flex items-center gap-2 px-6 py-4 border-b border-[#EDEBE6] bg-[#FAFAF8]">
          <span className="w-2 h-2 rounded-full bg-[#2D6A4F]" />
          <h2 className="text-sm font-[500] text-[#1A1917]">Active</h2>
          <span className="text-sm text-[#b0a89e]">{withRoadmap.length}</span>
        </div>

        {withRoadmap.length === 0 ? (
          <p className="px-6 py-8 text-sm text-[#b0a89e]">No roadmaps created yet.</p>
        ) : (
          <div className="divide-y divide-[#EDEBE6]">
            {withRoadmap.map((c) => {
              const r = c.roadmaps[0]!;
              const progress = phaseProgress(r);
              const startLabel = new Date(r.startDate).toLocaleDateString("en-AU", {
                day: "numeric", month: "short", year: "numeric",
              });
              return (
                <div key={c.id} className="flex items-center gap-4 px-6 py-4 hover:bg-[#FDFCF9] transition-colors">
                  <div className="w-9 h-9 rounded-full bg-[#EDE8E0] flex items-center justify-center flex-shrink-0">
                    <span className="text-[11px] font-[500] text-[#8C735A]">{initials(c.founderName)}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-[#1A1917] font-[500] truncate">{c.founderName}</p>
                    <p className="text-xs text-[#b0a89e] truncate">{c.businessName}</p>
                    <div className="flex items-center gap-3 mt-1.5">
                      <div className="flex-1 max-w-[120px] h-1 bg-[#EDEBE6] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#2D6A4F] rounded-full transition-all"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-[#b0a89e]">{progress}% phases set</span>
                    </div>
                    {r.phase1Focus && (
                      <p className="text-[11px] text-[#7a7268] mt-0.5 truncate">
                        M1: {r.phase1Focus}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className="text-[10px] text-[#b0a89e]">Started {startLabel}</span>
                    <Link
                      href={`/clients/${c.id}/roadmap`}
                      className="px-3 py-1.5 rounded-xl bg-[#1A1917] text-white text-[10px] tracking-[0.08em] hover:bg-[#2C2520] transition-colors"
                    >
                      View
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Clients without roadmaps */}
      {withoutRoadmap.length > 0 && (
        <div className="rounded-2xl border border-[#EDEBE6] overflow-hidden">
          <div className="flex items-center gap-2 px-6 py-4 border-b border-[#EDEBE6] bg-[#FAFAF8]">
            <span className="w-2 h-2 rounded-full bg-[#C8B89A]" />
            <h2 className="text-sm font-[500] text-[#1A1917]">No roadmap yet</h2>
            <span className="text-sm text-[#b0a89e]">{withoutRoadmap.length}</span>
          </div>
          <div className="divide-y divide-[#EDEBE6]">
            {withoutRoadmap.map((c) => (
              <div key={c.id} className="flex items-center gap-4 px-6 py-4 hover:bg-[#FDFCF9] transition-colors">
                <div className="w-9 h-9 rounded-full bg-[#F5F2ED] flex items-center justify-center flex-shrink-0">
                  <span className="text-[11px] font-[500] text-[#b0a89e]">{initials(c.founderName)}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-[#1A1917] truncate">{c.founderName}</p>
                  <p className="text-xs text-[#b0a89e] truncate">{c.businessName}</p>
                </div>
                <Link
                  href={`/clients/${c.id}/roadmap`}
                  className="px-3 py-1.5 rounded-xl border border-[#EDEBE6] text-[#7a7268] text-[10px] tracking-[0.08em] hover:border-[#C8B89A] hover:text-[#1A1917] transition-colors"
                >
                  Create
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
