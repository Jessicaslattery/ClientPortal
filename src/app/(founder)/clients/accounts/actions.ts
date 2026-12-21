"use server";

import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function deleteAccountAction(userId: string) {
  await requireAuth("founder");

  const user = await prisma.user.findUnique({ where: { id: userId }, select: { role: true } });
  if (!user) return;
  // Never allow deleting founder or staff logins from this screen
  if (user.role === "founder" || user.role === "staff") return;

  await prisma.message.deleteMany({ where: { senderId: userId } });
  await prisma.user.delete({ where: { id: userId } });

  revalidatePath("/clients/accounts");
  revalidatePath("/clients");
}
