"use server";

import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";

export async function disconnectInstagramAction() {
  const session = await requireAuth("client");
  if (!session.clientProfileId) return;

  const smsProfile = await prisma.smsClientProfile.findUnique({
    where: { clientProfileId: session.clientProfileId },
    select: { id: true, instagramConnection: { select: { id: true } } },
  });

  if (smsProfile?.instagramConnection) {
    await prisma.instagramConnection.delete({
      where: { id: smsProfile.instagramConnection.id },
    });
    await prisma.smsClientProfile.update({
      where: { id: smsProfile.id },
      data: { updatedAt: new Date() },
    });
  }

  redirect("/ig-connect");
}
