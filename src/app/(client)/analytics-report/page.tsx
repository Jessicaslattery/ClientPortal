import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

export default async function AnalyticsPage() {
  const session = await requireAuth("client");
  if (!session.clientProfileId) redirect("/login");

  const plans = await prisma.socialPlan.findMany({
    where: { clientProfileId: session.clientProfileId, status: "published" },
    orderBy: [{ year: "desc" }, { monthNumber: "desc" }],
    select: { analyticReport: true, monthNumber: true, year: true },
  });

  const now = new Date();
  const current = plans[0] ?? null;
  const monthLabel = current
    ? `${MONTHS[current.monthNumber - 1]} ${current.year}`
    : MONTHS[now.getMonth()] + " " + now.getFullYear();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-[200] text-[#1A1917]">Analytics Report</h1>
        <p className="mt-1.5 text-sm text-[#7a7268]">Your monthly performance report from your strategist.</p>
      </div>

      <div className="flex gap-2 items-center">
        <span className="text-[9px] tracking-[0.2em] uppercase text-[#b0a89e]">{monthLabel}</span>
      </div>

      {current?.analyticReport ? (
        <div className="rounded-2xl border border-[#EDEBE6] bg-white p-6">
          <div className="text-sm text-[#1A1917] font-[300] leading-relaxed whitespace-pre-wrap">
            {current.analyticReport}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#EDEBE6] p-12 text-center">
          <p className="text-sm text-[#b0a89e]">Your analytics report hasn&apos;t been published yet.</p>
          <p className="text-xs text-[#b0a89e]/70 mt-1">Check back soon — your strategist is working on this month&apos;s report.</p>
        </div>
      )}

      {plans.length > 1 && (
        <div>
          <h2 className="text-[10px] tracking-[0.15em] uppercase text-[#b0a89e] mb-4">Previous reports</h2>
          <div className="rounded-2xl border border-[#EDEBE6] divide-y divide-[#EDEBE6]">
            {plans.slice(1).map((plan) => (
              <details key={`${plan.year}-${plan.monthNumber}`} className="group">
                <summary className="flex items-center justify-between px-5 py-3.5 cursor-pointer list-none hover:bg-[#F5F2ED] transition-colors">
                  <span className="text-sm text-[#1A1917]">{MONTHS[plan.monthNumber - 1]} {plan.year}</span>
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.2" className="text-[#b0a89e] group-open:rotate-180 transition-transform">
                    <path d="M2 3.5l3 3 3-3" />
                  </svg>
                </summary>
                {plan.analyticReport ? (
                  <div className="border-t border-[#EDEBE6] px-5 py-5">
                    <p className="text-sm text-[#7a7268] leading-7 whitespace-pre-wrap">{plan.analyticReport}</p>
                  </div>
                ) : (
                  <div className="border-t border-[#EDEBE6] px-5 py-4">
                    <p className="text-xs text-[#b0a89e] italic">No report for this month.</p>
                  </div>
                )}
              </details>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
