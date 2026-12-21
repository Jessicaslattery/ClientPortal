"use server";

import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

// Marking a notification as read removes it from the list.
export async function markAllNotificationsReadAction() {
  await requireAuth(["founder", "staff"]);
  await prisma.notification.deleteMany({});
  revalidatePath("/notifications");
}

export async function markNotificationReadAction(id: string) {
  await requireAuth(["founder", "staff"]);
  await prisma.notification.deleteMany({ where: { id } });
  revalidatePath("/notifications");
}
