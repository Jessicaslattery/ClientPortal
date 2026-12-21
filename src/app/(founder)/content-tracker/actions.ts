"use server";

import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

type StatusField =
  | "planStatus" | "storiesStatus" | "analyticsStatus" | "strategyCallStatus"
  | "accountAuditStatus" | "competitorAuditStatus"
  | "weeklyCallsStatus" | "weeklyCall1Status" | "weeklyCall2Status" | "weeklyCall3Status" | "weeklyCall4Status" | "roadmap90Status" | "businessAuditStatus" | "healthCheckStatus";

const QUARTERLY_FIELDS: StatusField[] = [
  "accountAuditStatus", "competitorAuditStatus", "roadmap90Status", "businessAuditStatus",
];

export async function updateTrackerStatusAction(
  clientProfileId: string,
  month: string,
  field: StatusField,
  status: string
) {
  await requireAuth("founder");

  const existing = await prisma.socialPlanTracker.findUnique({
    where: { clientProfileId_month: { clientProfileId, month } },
    select: { completedAt: true },
  });

  const stamps = (existing?.completedAt ?? {}) as Record<string, string>;
  if (status === "done") {
    stamps[field] = new Date().toISOString();
  } else {
    delete stamps[field];
  }

  await prisma.socialPlanTracker.upsert({
    where: { clientProfileId_month: { clientProfileId, month } },
    update: { [field]: status, completedAt: stamps },
    create: { clientProfileId, month, [field]: status, completedAt: stamps },
  });

  revalidatePath("/content-tracker");
}

export async function updateTrackerNotesAction(
  clientProfileId: string,
  month: string,
  notes: string
) {
  await requireAuth("founder");

  await prisma.socialPlanTracker.upsert({
    where: { clientProfileId_month: { clientProfileId, month } },
    update: { notes },
    create: { clientProfileId, month, notes },
  });

  revalidatePath("/content-tracker");
}

/** Copies quarterly statuses from the previous month to the current month for all clients. Monthly items reset. */
export async function carryForwardAction(fromMonth: string, toMonth: string) {
  await requireAuth("founder");

  const prevEntries = await prisma.socialPlanTracker.findMany({
    where: { month: fromMonth },
  });

  for (const prev of prevEntries) {
    const quarterlyData = Object.fromEntries(
      QUARTERLY_FIELDS.map((f) => [f, prev[f]])
    );
    // carry quarterly stamps too
    const prevStamps = (prev.completedAt ?? {}) as Record<string, string>;
    const carriedStamps = Object.fromEntries(
      QUARTERLY_FIELDS.filter((f) => prevStamps[f]).map((f) => [f, prevStamps[f]])
    );

    await prisma.socialPlanTracker.upsert({
      where: { clientProfileId_month: { clientProfileId: prev.clientProfileId, month: toMonth } },
      update: quarterlyData,
      create: {
        clientProfileId: prev.clientProfileId,
        month: toMonth,
        ...quarterlyData,
        completedAt: carriedStamps,
      },
    });
  }

  revalidatePath("/content-tracker");
}
