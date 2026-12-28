"use server";

import { requireAuth } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { cleanPayload, type RoadmapPayload } from "@/lib/roadmap";

export async function saveMyRoadmapAction(p: RoadmapPayload) {
  const session = await requireAuth("client");
  if (!session.clientProfileId) return;
  const r = await prisma.clientRoadmap.findFirst({ where: { clientProfileId: session.clientProfileId, status: "active" }, orderBy: { createdAt: "desc" } });
  if (!r) return;
  const { months, weeks } = cleanPayload(p);
  await logActivity(session.clientProfileId, "Updated their roadmap");
  await prisma.clientRoadmap.update({
    where: { id: r.id },
    data: { phase1Focus: months[0] || null, phase2Focus: months[1] || null, phase3Focus: months[2] || null, monthsJson: JSON.stringify(months), weeksJson: JSON.stringify(weeks) },
  });
  revalidatePath("/roadmap");
  revalidatePath(`/clients/${session.clientProfileId}/roadmap`);
}
