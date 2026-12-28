"use server";

import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { isFirstUnread, notifyClientOfMessage } from "@/lib/notify";

export async function sendFounderMessageAction(
  _prev: { error?: string; success?: boolean },
  formData: FormData
): Promise<{ error?: string; success?: boolean }> {
  const session = await requireAuth("founder");

  const clientProfileId = formData.get("clientProfileId") as string;
  const content = (formData.get("content") as string)?.trim();
  const attachmentUrl = (formData.get("attachmentUrl") as string) || null;
  const attachmentName = (formData.get("attachmentName") as string) || null;

  if (!clientProfileId || (!content && !attachmentUrl)) return { error: "Message cannot be empty." };

  const first = await isFirstUnread(clientProfileId, "founder");
  await prisma.message.create({
    data: {
      clientProfileId,
      senderId: session.id,
      senderRole: "founder",
      content: content || "🎤 Voice message",
      attachmentUrl,
      attachmentName,
    },
  });

  if (first) await notifyClientOfMessage(clientProfileId, content || "Voice message");
  // No revalidatePath: the sender's screen already shows the message (see MessageThread).
  return { success: true };
}

export async function scheduleMessageAction(
  clientProfileId: string,
  content: string,
  scheduledFor: string
): Promise<{ success: boolean }> {
  await requireAuth("founder");

  await prisma.scheduledMessage.create({
    data: {
      clientProfileId,
      type: "direct_message",
      content,
      scheduledFor: new Date(scheduledFor),
    },
  });

  revalidatePath("/inbox");
  return { success: true };
}

export async function editFounderMessageAction(messageId: string, content: string): Promise<{ ok: boolean; editedAt?: string }> {
  await requireAuth("founder");
  const text = content.trim();
  if (!text) return { ok: false };
  const m = await prisma.message.findUnique({ where: { id: messageId }, select: { senderRole: true, attachmentName: true } });
  if (!m || m.senderRole !== "founder" || m.attachmentName === "voice-memo") return { ok: false };
  const updated = await prisma.message.update({ where: { id: messageId }, data: { content: text, editedAt: new Date() }, select: { editedAt: true, clientProfileId: true } });
  revalidatePath("/inbox");
  revalidatePath("/messages");
  revalidatePath("/social/messages");
  return { ok: true, editedAt: updated.editedAt?.toISOString() };
}

export async function deleteMessageForEveryoneAction(messageId: string): Promise<void> {
  await requireAuth("founder");
  await prisma.message.delete({ where: { id: messageId } });
  revalidatePath("/inbox");
}

export async function markConversationUnreadAction(clientProfileId: string): Promise<{ ok: boolean }> {
  await requireAuth("founder");

  // Set the most recent client message back to unread so the conversation gets the unread badge
  const lastClientMsg = await prisma.message.findFirst({
    where: { clientProfileId, senderRole: "client" },
    orderBy: { createdAt: "desc" },
  });

  if (!lastClientMsg) return { ok: false }; // nothing from the client to mark unread

  await prisma.message.update({
    where: { id: lastClientMsg.id },
    data: { read: false },
  });

  revalidatePath("/inbox");
  return { ok: true };
}
