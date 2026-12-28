"use server";

import { requireAuth } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { parseQuarters, type Quarter } from "@/lib/yearRoadmap";

// The client edits their own published roadmap.
export async function saveMyYearRoadmapAction(quarters: Quarter[]) {
  const session = await requireAuth("client");
  if (!session.clientProfileId) return;
  const existing = await prisma.yearRoadmap.findUnique({ where: { clientProfileId: session.clientProfileId } });
  if (!existing?.published) return;
  await logActivity(session.clientProfileId, "Updated their roadmap");
  await prisma.yearRoadmap.update({ where: { id: existing.id }, data: { quartersJson: JSON.stringify(parseQuarters(JSON.stringify(quarters))) } });
  revalidatePath("/roadmap");
  revalidatePath(`/clients/${session.clientProfileId}/roadmap`);
}
