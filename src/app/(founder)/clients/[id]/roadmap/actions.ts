"use server";

import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { cleanPayload, type RoadmapPayload } from "@/lib/roadmap";

export async function saveRoadmapDataAction(clientProfileId: string, p: RoadmapPayload) {
  await requireAuth("founder");
  const { months, weeks } = cleanPayload(p);
  const existing = await prisma.clientRoadmap.findFirst({ where: { clientProfileId }, orderBy: { createdAt: "desc" } });
  const data = {
    title: p.title?.trim() || "Roadmap",
    ...(p.startDate ? { startDate: new Date(p.startDate) } : {}),
    phase1Focus: months[0] || null,
    phase2Focus: months[1] || null,
    phase3Focus: months[2] || null,
    monthsJson: JSON.stringify(months),
    weeksJson: JSON.stringify(weeks),
  };
  if (existing) await prisma.clientRoadmap.update({ where: { id: existing.id }, data });
  else await prisma.clientRoadmap.create({ data: { ...data, startDate: p.startDate ? new Date(p.startDate) : new Date(), clientProfileId, status: "draft" } });
  revalidatePath(`/clients/${clientProfileId}/roadmap`);
  revalidatePath("/roadmap");
}

export async function setRoadmapPublishedAction(clientProfileId: string, published: boolean) {
  await requireAuth("founder");
  const existing = await prisma.clientRoadmap.findFirst({ where: { clientProfileId }, orderBy: { createdAt: "desc" } });
  if (!existing) return;
  await prisma.clientRoadmap.update({ where: { id: existing.id }, data: { status: published ? "active" : "draft" } });
  revalidatePath(`/clients/${clientProfileId}/roadmap`);
  revalidatePath("/roadmap");
}
