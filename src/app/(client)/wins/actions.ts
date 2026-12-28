"use server";

import { requireAuth } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { notifyWin } from "@/lib/onboarding";

export async function logWinAction(_prev: unknown, formData: FormData) {
  const session = await requireAuth("client");
  await logActivity(session.clientProfileId, "Logged a win");
  if (!session.clientProfileId) return { error: "No profile found." };

  const title = (formData.get("title") as string)?.trim();
  const description = (formData.get("description") as string)?.trim() || null;
  const category = (formData.get("category") as string) || "general";

  if (!title) return { error: "Title is required." };

  await prisma.clientWin.create({
    data: {
      clientProfileId: session.clientProfileId,
      title,
      description,
      category,
    },
  });

  await notifyWin(session.clientProfileId, title);

  revalidatePath("/wins");
  revalidatePath("/home");
  return { success: "Win logged! 🎉" };
}
