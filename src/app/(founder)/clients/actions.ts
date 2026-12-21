"use server";

import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export type ClientBoardStatus = "onboarding" | "active" | "cancelling" | "past";

export async function moveClientAction(clientId: string, toStatus: ClientBoardStatus) {
  await requireAuth("founder");

  const now = new Date();
  const thirtyDays = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  const update =
    toStatus === "onboarding"
      ? { isActive: true, endDate: null }
      : toStatus === "active"
      ? { isActive: true, endDate: null }
      : toStatus === "cancelling"
      ? { isActive: false, endDate: thirtyDays }
      : /* past */ { isActive: false, endDate: now };

  await prisma.clientProfile.update({ where: { id: clientId }, data: update });
  revalidatePath("/clients");
}
