import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getPackages } from "@/lib/content";
import { ContentTrackerWrapper } from "@/components/founder/ContentTrackerWrapper";

export default async function ContentTrackerPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  await requireAuth("founder");

  const { month: monthParam } = await searchParams;

  const now = new Date();
  const month = monthParam ?? `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  // Previous month string for carry-forward
  const [y, m] = month.split("-").map(Number);
  const prevYear = m === 1 ? y - 1 : y;
  const prevMonthNum = m === 1 ? 12 : m - 1;
  const prevMonth = `${prevYear}-${String(prevMonthNum).padStart(2, "0")}`;

  const packageDefs = await getPackages();
  const clients = await prisma.clientProfile.findMany({
    where: { package: { in: ["sms", "consulting"] }, isActive: true },
    select: {
      id: true,
      founderName: true,
      businessName: true,
      package: true,
      tier: true,
      hiddenTabs: true,
      startDate: true,
      socialTrackerEntries: { where: { month } },
    },
    orderBy: { founderName: "asc" },
  });

  // Check if previous month has any entries (for carry-forward prompt)
  const prevMonthCount = await prisma.socialPlanTracker.count({ where: { month: prevMonth } });
  const hasPrevData = prevMonthCount > 0;

  type S = "not_started" | "in_progress" | "done";
  const allRows = clients.map((c) => {
    const e = c.socialTrackerEntries[0];
    const completedAt = (e?.completedAt ?? {}) as Record<string, string>;
    // Older entries had one "Weekly Calls" tick. If it was marked done, show all four calls as done.
    const legacyDone = e?.weeklyCallsStatus === "done";
    const call = (v: string | undefined): S => (v && v !== "not_started" ? (v as S) : legacyDone ? "done" : "not_started");
    return {
      clientProfileId: c.id,
      name: c.founderName,
      business: c.businessName,
      package: c.package ?? "sms",
      startDate: c.startDate,
      planStatus:            (e?.planStatus            ?? "not_started") as S,
      storiesStatus:         (e?.storiesStatus         ?? "not_started") as S,
      analyticsStatus:       (e?.analyticsStatus       ?? "not_started") as S,
      strategyCallStatus:    (e?.strategyCallStatus    ?? "not_started") as S,
      accountAuditStatus:    (e?.accountAuditStatus    ?? "not_started") as S,
      competitorAuditStatus: (e?.competitorAuditStatus ?? "not_started") as S,
      weeklyCallsStatus:     (e?.weeklyCallsStatus     ?? "not_started") as S,
      weeklyCall1Status:     call(e?.weeklyCall1Status),
      weeklyCall2Status:     call(e?.weeklyCall2Status),
      weeklyCall3Status:     call(e?.weeklyCall3Status),
      weeklyCall4Status:     call(e?.weeklyCall4Status),
      roadmap90Status:       (e?.roadmap90Status       ?? "not_started") as S,
      healthCheckStatus:     (e?.healthCheckStatus     ?? "not_started") as S,
      notes: e?.notes ?? "",
      completedAt,
    };
  });

  // Consulting + Socials clients (a full-portal package ticked "Includes socials", Social Strategy switched on)
  // get their own list with both sets of deliverables.
  const alsoSocial = new Set(
    clients
      .filter((c) => c.package === "consulting" && packageDefs.find((p) => p.name === c.tier)?.socials === true && !(c.hiddenTabs ?? []).includes("social-strategy"))
      .map((c) => c.id)
  );
  const socialRows = allRows.filter((r) => r.package === "sms");
  const comboRows = allRows.filter((r) => r.package === "consulting" && alsoSocial.has(r.clientProfileId));
  const consultingRows = allRows.filter((r) => r.package === "consulting" && !alsoSocial.has(r.clientProfileId));

  const [year, monthNum] = month.split("-");
  const monthLabel = new Date(Number(year), Number(monthNum) - 1).toLocaleDateString("en-AU", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-10 max-w-5xl">
      <div className="border-b border-[#EDEBE6] pb-6">
        <p className="text-[9px] tracking-[0.22em] text-[#7a7268] mb-1">Clients</p>
        <h1 className="text-5xl font-[300] tracking-tight text-[#1A1917]">Deliverables Tracker</h1>
        <p className="mt-1.5 text-sm text-[#7a7268]">{monthLabel}: track all deliverables per client</p>
      </div>

      <ContentTrackerWrapper
        socialRows={socialRows}
        comboRows={comboRows}
        consultingRows={consultingRows}
        month={month}
        prevMonth={prevMonth}
        hasPrevData={hasPrevData}
      />
    </div>
  );
}
