"use server";

import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function markAllNotificationsReadAction() {
  await requireAuth(["founder", "staff"]);
  await prisma.notification.updateMany({ where: { readAt: null }, data: { readAt: new Date() } });
  revalidatePath("/notifications");
}

export async function markNotificationReadAction(id: string) {
  await requireAuth(["founder", "staff"]);
  await prisma.notification.update({ where: { id }, data: { readAt: new Date() } });
  revalidatePath("/notifications");
}
