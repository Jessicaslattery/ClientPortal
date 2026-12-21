"use server";

import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function notifyCheckInAction(clientProfileId: string): Promise<{ success: boolean; error?: string }> {
  const session = await requireAuth("founder");

  if (!clientProfileId) return { success: false, error: "Missing client." };

  await prisma.message.create({
    data: {
      clientProfileId,
      senderId: session.id,
      senderRole: "founder",
      content: "Hey! Just a quick reminder to submit your weekly check-in when you get a chance 😊",
    },
  });

  revalidatePath("/check-ins");
  revalidatePath("/messages");
  return { success: true };
}
