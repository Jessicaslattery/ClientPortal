"use server";

import { requireAuth } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { isFirstUnread, notifyFounderOfMessage } from "@/lib/notify";

export async function sendMessage(content: string, clientProfileId: string, attachmentUrl?: string, attachmentName?: string) {
  const session = await requireAuth("client");
  await logActivity(session.clientProfileId, "Sent a message");

  if (session.clientProfileId !== clientProfileId) {
    throw new Error("Not authorised");
  }

  if (!content.trim() && !attachmentUrl) return;

  const first = await isFirstUnread(clientProfileId, "client");
  await prisma.message.create({
    data: {
      clientProfileId,
      senderId: session.id,
      senderRole: "client",
      content: content.trim() || "🎤 Voice message",
      attachmentUrl: attachmentUrl ?? null,
      attachmentName: attachmentName ?? null,
    },
  });

  if (first) await notifyFounderOfMessage(clientProfileId, content.trim() || "Voice message");
  // No revalidatePath here: the sender's screen already shows the message, and the other
  // person's page is always fetched fresh. Revalidating made the sender's page reload.
}

// Marks the founder's messages as read and refreshes the unread badge in the menu.
export async function markMessagesReadAction() {
  const session = await requireAuth("client");
  if (!session.clientProfileId) return;
  await prisma.message.updateMany({
    where: { clientProfileId: session.clientProfileId, senderRole: "founder", read: false },
    data: { read: true },
  });
  revalidatePath("/", "layout");
}
