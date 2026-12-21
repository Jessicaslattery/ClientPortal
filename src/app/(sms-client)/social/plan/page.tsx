import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

const SECTION_LABELS: Record<string, string> = {
  contentPillars: "Content Pillars",
  brandVoiceNotes: "Brand Voice",
  storyOutlines: "Story Outlines",
  dailyPostingGuide: "Daily Posting Guide",
  socialAudit: "Social Audit",
  analyticReport: "Analytic Report",
  businessAudit: "Business Audit",
  competitorAudit: "Competitor Audit",
};

export default async function SocialPlanPage() {
  const session = await requireAuth("client");
  if (!session.clientProfileId) redirect("/login");

  const now = new Date();

  const plans = await prisma.socialPlan.findMany({
    where: {
      clientProfileId: session.clientProfileId,
      status: "published",
    },
    orderBy: [{ year: "desc" }, { monthNumber: "desc" }],
    select: {
      id: true,
      monthNumber: true,
      year: true,
      contentPillars: true,
      brandVoiceNotes: true,
      storyOutlines: true,
      dailyPostingGuide: true,
      socialAudit: true,
      analyticReport: true,
      businessAudit: true,
      competitorAudit: true,
    },
  });

  const currentPlan = plans.find(
    (p) => p.monthNumber === now.getMonth() + 1 && p.year === now.getFullYear()
  ) ?? plans[0] ?? null;

  const monthLabel = currentPlan
    ? `${MONTHS[currentPlan.monthNumber - 1]} ${currentPlan.year}`
    : `${MONTHS[now.getMonth()]} ${now.getFullYear()}`;

  const sections = currentPlan
    ? Object.entries(SECTION_LABELS)
        .map(([key, label]) => ({
          key,
          label,
          content: (currentPlan as Record<string, string | number | null>)[key] as string | null,
        }))
        .filter((s) => s.content)
    : [];

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[9px] tracking-[0.22em] uppercase text-[#b0a89e]">{monthLabel}</p>
        <h1 className="mt-1 text-3xl font-[200] text-[#1A1917] tracking-tight">Social Plan</h1>
        <p className="mt-2 text-sm text-[#7a7268] font-[300] leading-relaxed max-w-xl">
          Your monthly social strategy from your strategist.
        </p>
      </div>

      {plans.length > 1 && (
        <div className="flex gap-2 flex-wrap">
          {plans.map((p) => {
            const isCurrent = p.id === currentPlan?.id;
            return (
              <span
                key={p.id}
                className={`px-3 py-1 rounded-xl text-xs ${
                  isCurrent
                    ? "bg-[#1A1917] text-white"
                    : "border border-[#EDEBE6] text-[#7a7268]"
                }`}
              >
                {MONTHS[p.monthNumber - 1].slice(0, 3)} {p.year}
              </span>
            );
          })}
        </div>
      )}

      {sections.length > 0 ? (
        <div className="space-y-6">
          {sections.map(({ key, label, content }) => (
            <div key={key} className="rounded-2xl border border-[#EDEBE6] bg-white overflow-hidden">
              <div className="px-6 py-4 border-b border-[#EDEBE6] bg-[#FAFAF8]">
                <p className="text-[10px] tracking-[0.18em] uppercase text-[#b0a89e]">{label}</p>
              </div>
              <div className="px-6 py-5">
                <div className="text-sm text-[#1A1917] font-[300] leading-relaxed whitespace-pre-wrap">
                  {content}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#EDEBE6] p-10 text-center">
          <p className="text-sm text-[#b0a89e]">Your social plan hasn&apos;t been published yet.</p>
          <p className="text-xs text-[#b0a89e]/70 mt-1">Check back soon — your strategist is working on this month&apos;s plan.</p>
        </div>
      )}
    </div>
  );
}
