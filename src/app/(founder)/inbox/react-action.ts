"use server";

import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function toggleFounderReactionAction(messageId: string, emoji: string) {
  await requireAuth("founder");

  const msg = await prisma.message.findUnique({ where: { id: messageId }, select: { reactions: true } });
  if (!msg) return;

  const reactions = (msg.reactions ?? {}) as Record<string, string[]>;
  const role = "founder";
  const existing = reactions[emoji] ?? [];
  if (existing.includes(role)) {
    reactions[emoji] = existing.filter((r) => r !== role);
    if (reactions[emoji].length === 0) delete reactions[emoji];
  } else {
    reactions[emoji] = [...existing, role];
  }

  await prisma.message.update({ where: { id: messageId }, data: { reactions } });
  revalidatePath("/inbox");
  revalidatePath("/messages");
}
