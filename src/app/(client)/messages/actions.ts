"use server";

import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { isFirstUnread, notifyFounderOfMessage } from "@/lib/notify";

export async function sendMessage(content: string, clientProfileId: string, attachmentUrl?: string, attachmentName?: string) {
  const session = await requireAuth("client");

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
  revalidatePath("/messages");
  revalidatePath("/inbox");
}
