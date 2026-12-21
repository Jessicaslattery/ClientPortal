import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";

const RATING_CONFIG: Record<string, { label: string; color: string; bg: string; dot: string }> = {
  strong:   { label: "Strong",     color: "#2D6A4F", bg: "#E5F2EC", dot: "#2D6A4F" },
  building: { label: "Building",   color: "#8C735A", bg: "#F5EFE5", dot: "#8C735A" },
  focus:    { label: "Focus area", color: "#9B2335", bg: "#F9E5E8", dot: "#9B2335" },
};

const CATEGORY_LABELS: Record<string, string> = {
  profile_bio:    "Profile & Bio",
  content_mix:    "Content Mix",
  consistency:    "Consistency",
  engagement:     "Engagement",
  views_to_leads: "Views → Leads",
  hashtag:        "Hashtag Strategy",
  reels:          "Reels Performance",
};

export default async function SmsAuditPage() {
  const session = await requireAuth("client");
  if (!session.clientProfileId) redirect("/login");

  const smsProfile = await prisma.smsClientProfile.findUnique({
    where: { clientProfileId: session.clientProfileId },
    select: {
      igHandle: true,
      quarterlyAudits: {
        where: { published: true },
        orderBy: { createdAt: "desc" },
        take: 1,
        include: { healthRatings: true },
      },
      competitors: {
        orderBy: { isClient: "desc" },
      },
    },
  });

  const audit = smsProfile?.quarterlyAudits[0] ?? null;
  const competitors = smsProfile?.competitors ?? [];
  const healthRatings = audit?.healthRatings ?? [];

  if (!audit && competitors.length === 0) {
    return (
      <div className="space-y-8">
        <div>
          <p className="text-[9px] tracking-[0.22em] uppercase text-[#b0a89e]">Your account</p>
          <h1 className="mt-1 text-3xl font-[200] text-[#1A1917] tracking-tight">Social Audit</h1>
          <p className="mt-2 text-sm text-[#7a7268] font-[300] leading-relaxed max-w-xl">
            A health check of your account and how you compare to competitors in your space.
          </p>
        </div>
        <div className="rounded-2xl border border-dashed border-[#EDEBE6] p-12 text-center">
          <p className="text-sm text-[#b0a89e]">Your audit hasn&apos;t been published yet.</p>
          <p className="text-xs text-[#b0a89e]/70 mt-1">Your strategist will complete this after reviewing your account.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[9px] tracking-[0.22em] uppercase text-[#b0a89e]">Your account</p>
        <h1 className="mt-1 text-3xl font-[200] text-[#1A1917] tracking-tight">Social Audit</h1>
        <p className="mt-2 text-sm text-[#7a7268] font-[300] leading-relaxed max-w-xl">
          A health check of your account and how you compare to competitors in your space.
        </p>
        {audit && (
          <p className="mt-1 text-xs text-[#b0a89e]">
            {audit.quarter} · Last updated {new Date(audit.updatedAt).toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric" })}
          </p>
        )}
      </div>

      {/* Account health ratings */}
      {healthRatings.length > 0 && (
        <div className="rounded-2xl border border-[#EDEBE6] overflow-hidden">
          <div className="px-6 py-4 bg-[#F5F3EF] border-b border-[#EDEBE6]">
            <p className="text-[9px] tracking-[0.22em] uppercase text-[#b0a89e]">Account health</p>
          </div>
          <div className="divide-y divide-[#EDEBE6]">
            {healthRatings.map((r) => {
              const rc = RATING_CONFIG[r.rating] ?? RATING_CONFIG["building"];
              return (
                <div key={r.id} className="px-6 py-4 flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm text-[#1A1917] font-[300]">
                        {CATEGORY_LABELS[r.category] ?? r.category}
                      </p>
                      <span
                        className="text-[9px] tracking-[0.1em] uppercase px-2 py-0.5 rounded-full shrink-0"
                        style={{ color: rc.color, background: rc.bg }}
                      >
                        {rc.label}
                      </span>
                    </div>
                    {r.note && (
                      <p className="text-xs text-[#7a7268] font-[300] leading-relaxed">{r.note}</p>
                    )}
                  </div>
                  <div
                    className="w-2 h-2 rounded-full shrink-0 mt-1.5"
                    style={{ background: rc.dot }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Audit report text */}
      {audit?.reportText && (
        <div className="rounded-2xl border border-[#EDEBE6] overflow-hidden">
          <div className="px-6 py-4 bg-[#F5F3EF] border-b border-[#EDEBE6]">
            <p className="text-[9px] tracking-[0.22em] uppercase text-[#b0a89e]">Full audit notes</p>
          </div>
          <div className="px-6 py-5">
            <p className="text-sm text-[#1A1917] font-[300] leading-relaxed whitespace-pre-wrap">{audit.reportText}</p>
          </div>
        </div>
      )}

      {/* Competitor table */}
      {competitors.length > 0 && (
        <div className="rounded-2xl border border-[#EDEBE6] overflow-hidden">
          <div className="px-6 py-4 bg-[#F5F3EF] border-b border-[#EDEBE6]">
            <p className="text-[9px] tracking-[0.22em] uppercase text-[#b0a89e]">Competitor landscape</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-[#EDEBE6]">
                  {["Handle", "Followers", "Posts/wk", "Eng. rate", "Top format"].map((h) => (
                    <th key={h} className="px-4 py-2.5 text-left text-[9px] tracking-[0.14em] uppercase text-[#b0a89e] font-[400]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDEBE6]">
                {competitors.map((c) => (
                  <tr key={c.id} className={c.isClient ? "bg-[#F5F3EF]" : ""}>
                    <td className="px-4 py-3 text-[#1A1917] font-[300]">
                      {c.handle}
                      {c.isClient && (
                        <span className="ml-1.5 text-[8px] tracking-[0.1em] uppercase text-[#8C735A]">you</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-[#7a7268]">
                      {c.followersCount != null ? c.followersCount.toLocaleString() : "-"}
                    </td>
                    <td className="px-4 py-3 text-[#7a7268]">
                      {c.postsPerWeek != null ? c.postsPerWeek : "-"}
                    </td>
                    <td className="px-4 py-3 text-[#7a7268]">
                      {c.avgEngagement != null ? `${c.avgEngagement}%` : "-"}
                    </td>
                    <td className="px-4 py-3 text-[#7a7268] capitalize">
                      {c.topFormat ?? "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
