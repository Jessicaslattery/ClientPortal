"use server";

import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { parseQuarters, type Quarter } from "@/lib/yearRoadmap";

export async function saveYearRoadmapAction(clientProfileId: string, year: number, quarters: Quarter[]) {
  await requireAuth("founder");
  const quartersJson = JSON.stringify(parseQuarters(JSON.stringify(quarters)));
  await prisma.yearRoadmap.upsert({
    where: { clientProfileId },
    create: { clientProfileId, year, quartersJson },
    update: { quartersJson, year },
  });
  revalidatePath(`/clients/${clientProfileId}/roadmap`);
  revalidatePath("/roadmap");
}

export async function setYearRoadmapPublishedAction(clientProfileId: string, published: boolean) {
  await requireAuth("founder");
  await prisma.yearRoadmap.upsert({
    where: { clientProfileId },
    create: { clientProfileId, year: new Date().getFullYear(), published },
    update: { published },
  });
  revalidatePath(`/clients/${clientProfileId}/roadmap`);
  revalidatePath("/roadmap");
}
