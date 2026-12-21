"use server";

import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function scheduleCallAction(
  clientProfileId: string,
  title: string,
  scheduledAt: string
): Promise<{ error?: string; success?: boolean }> {
  await requireAuth("founder");

  if (!clientProfileId || !title.trim() || !scheduledAt) {
    return { error: "All fields are required." };
  }

  const date = new Date(scheduledAt);
  if (isNaN(date.getTime())) return { error: "Invalid date." };

  await prisma.call.create({
    data: {
      clientProfileId,
      title: title.trim(),
      scheduledAt: date,
    },
  });

  revalidatePath("/calendar");
  return { success: true };
}

export async function deleteCallAction(callId: string): Promise<void> {
  await requireAuth("founder");
  await prisma.call.delete({ where: { id: callId } });
  revalidatePath("/calendar");
}
