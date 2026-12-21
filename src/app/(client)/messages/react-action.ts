"use server";

import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function toggleReactionAction(messageId: string, emoji: string) {
  const session = await requireAuth("client");

  const msg = await prisma.message.findUnique({ where: { id: messageId }, select: { reactions: true, clientProfileId: true } });
  if (!msg || msg.clientProfileId !== session.clientProfileId) return;

  const reactions = (msg.reactions ?? {}) as Record<string, string[]>;
  const role = "client";
  const existing = reactions[emoji] ?? [];
  if (existing.includes(role)) {
    reactions[emoji] = existing.filter((r) => r !== role);
    if (reactions[emoji].length === 0) delete reactions[emoji];
  } else {
    reactions[emoji] = [...existing, role];
  }

  await prisma.message.update({ where: { id: messageId }, data: { reactions } });
  revalidatePath("/messages");
}
