import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";

export default async function AnalyticReportPage() {
  const session = await requireAuth("client");
  if (!session.clientProfileId) redirect("/login");

  const now = new Date();
  const plan = await prisma.socialPlan.findFirst({
    where: {
      clientProfileId: session.clientProfileId,
      status: "published",
    },
    orderBy: [{ year: "desc" }, { monthNumber: "desc" }],
    select: { analyticReport: true, monthNumber: true, year: true },
  });

  const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const monthLabel = plan
    ? `${MONTHS[plan.monthNumber - 1]} ${plan.year}`
    : MONTHS[now.getMonth()] + " " + now.getFullYear();

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[9px] tracking-[0.22em] uppercase text-[#b0a89e]">{monthLabel}</p>
        <h1 className="mt-1 text-3xl font-[200] text-[#1A1917] tracking-tight">Analytic Report</h1>
        <p className="mt-2 text-sm text-[#7a7268] font-[300] leading-relaxed max-w-xl">
          Your monthly performance report from your strategist.
        </p>
      </div>

      {plan?.analyticReport ? (
        <div className="rounded-2xl border border-[#EDEBE6] bg-white p-6">
          <div className="text-sm text-[#1A1917] font-[300] leading-relaxed whitespace-pre-wrap">
            {plan.analyticReport}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#EDEBE6] p-10 text-center">
          <p className="text-sm text-[#b0a89e]">Your analytic report hasn&apos;t been published yet.</p>
          <p className="text-xs text-[#b0a89e]/70 mt-1">Check back soon — your strategist is working on this month&apos;s report.</p>
        </div>
      )}
    </div>
  );
}
