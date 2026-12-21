"use server";

import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function deleteClientAction(clientProfileId: string) {
  await requireAuth("founder");

  const profile = await prisma.clientProfile.findUniqueOrThrow({
    where: { id: clientProfileId },
    select: { userId: true },
  });

  // Delete messages sent by this user (FK has no cascade)
  await prisma.message.deleteMany({ where: { senderId: profile.userId } });

  await prisma.user.delete({ where: { id: profile.userId } });

  redirect("/clients");
}

export async function cancelClientAction(clientProfileId: string, currentlyActive: boolean) {
  await requireAuth("founder");

  await prisma.clientProfile.update({
    where: { id: clientProfileId },
    data: {
      isActive: !currentlyActive,
      endDate: currentlyActive ? new Date() : null,
    },
  });

  revalidatePath(`/clients/${clientProfileId}`);
  revalidatePath("/clients");
}
