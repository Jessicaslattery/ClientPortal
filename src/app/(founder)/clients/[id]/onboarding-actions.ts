"use server";

import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function toggleOnboardingStepAction(
  clientProfileId: string,
  stepNumber: number,
  currentStatus: string
): Promise<{ success: boolean }> {
  await requireAuth("founder");

  const newStatus = currentStatus === "complete" ? "pending" : "complete";
  const completedAt = newStatus === "complete" ? new Date() : null;

  const existing = await prisma.onboardingStep.findFirst({
    where: { clientProfileId, step: stepNumber },
  });

  if (existing) {
    await prisma.onboardingStep.update({
      where: { id: existing.id },
      data: { status: newStatus, completedAt },
    });
  } else {
    await prisma.onboardingStep.create({
      data: {
        clientProfileId,
        step: stepNumber,
        status: newStatus,
        completedAt,
      },
    });
  }

  revalidatePath(`/clients/${clientProfileId}`);
  return { success: true };
}
