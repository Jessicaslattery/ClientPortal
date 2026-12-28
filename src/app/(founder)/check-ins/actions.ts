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

export async function addClientNoteAction(clientProfileId: string, body: string, checkInId?: string): Promise<{ error?: string }> {
  await requireAuth("founder");
  const text = (body ?? "").trim();
  if (!clientProfileId || !text) return { error: "Write a note first." };
  await prisma.clientNote.create({ data: { clientProfileId, body: text.slice(0, 5000), checkInId: checkInId || null } });
  revalidatePath("/check-ins");
  revalidatePath(`/clients/${clientProfileId}`);
  return {};
}

export async function deleteClientNoteAction(id: string): Promise<void> {
  await requireAuth("founder");
  const n = await prisma.clientNote.findUnique({ where: { id }, select: { clientProfileId: true } });
  await prisma.clientNote.deleteMany({ where: { id } });
  revalidatePath("/check-ins");
  if (n) revalidatePath(`/clients/${n.clientProfileId}`);
}

export async function setCheckInReviewedAction(id: string, reviewed: boolean): Promise<void> {
  await requireAuth("founder");
  await prisma.checkIn.update({ where: { id }, data: { reviewedAt: reviewed ? new Date() : null } });
  revalidatePath("/check-ins");
}
