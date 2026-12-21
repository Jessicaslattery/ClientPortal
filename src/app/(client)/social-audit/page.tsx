import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

export default async function SocialAuditPage() {
  const session = await requireAuth("client");
  if (!session.clientProfileId) redirect("/login");

  const plan = await prisma.socialPlan.findFirst({
    where: { clientProfileId: session.clientProfileId, status: "published" },
    orderBy: [{ year: "desc" }, { monthNumber: "desc" }],
    select: { socialAudit: true, competitorAudit: true, monthNumber: true, year: true },
  });

  const now = new Date();
  const monthLabel = plan
    ? `${MONTHS[plan.monthNumber - 1]} ${plan.year}`
    : MONTHS[now.getMonth()] + " " + now.getFullYear();

  const hasContent = plan?.socialAudit || plan?.competitorAudit;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-[200] text-[#1A1917]">Account Audit</h1>
        <p className="mt-1.5 text-sm text-[#7a7268]">Your account health check and competitor landscape.</p>
      </div>

      <p className="text-[9px] tracking-[0.2em] uppercase text-[#b0a89e]">{monthLabel}</p>

      {!hasContent && (
        <div className="rounded-2xl border border-dashed border-[#EDEBE6] p-12 text-center">
          <p className="text-sm text-[#b0a89e]">Your audit hasn&apos;t been published yet.</p>
          <p className="text-xs text-[#b0a89e]/70 mt-1">Your strategist will complete this after reviewing your account.</p>
        </div>
      )}

      {plan?.socialAudit && (
        <div className="rounded-2xl border border-[#EDEBE6] bg-white p-6 space-y-2">
          <p className="text-[10px] tracking-[0.15em] uppercase text-[#b0a89e]">Account Audit</p>
          <div className="text-sm text-[#1A1917] font-[300] leading-relaxed whitespace-pre-wrap">
            {plan.socialAudit}
          </div>
        </div>
      )}

      {plan?.competitorAudit && (
        <div className="rounded-2xl border border-[#EDEBE6] bg-white p-6 space-y-2">
          <p className="text-[10px] tracking-[0.15em] uppercase text-[#b0a89e]">Competitor Audit</p>
          <div className="text-sm text-[#1A1917] font-[300] leading-relaxed whitespace-pre-wrap">
            {plan.competitorAudit}
          </div>
        </div>
      )}
    </div>
  );
}
