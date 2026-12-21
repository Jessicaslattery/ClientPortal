"use server";

import { requireAuth } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function updateBusinessIntakeAction(
  _prev: { error?: string; success?: boolean },
  formData: FormData
): Promise<{ error?: string; success?: boolean }> {
  const session = await requireAuth("client");
  await logActivity(session.clientProfileId, "Updated their business details");
  if (!session.clientProfileId) return { error: "Not authorised." };

  const data = {
    whatTheyDo: (formData.get("whatTheyDo") as string)?.trim() || "",
    whoTheyServe: (formData.get("whoTheyServe") as string)?.trim() || "",
    biggestChallenge: (formData.get("biggestChallenge") as string)?.trim() || "",
    goalOne: (formData.get("goalOne") as string)?.trim() || "",
    goalTwo: (formData.get("goalTwo") as string)?.trim() || "",
    goalThree: (formData.get("goalThree") as string)?.trim() || "",
    personalStory: (formData.get("personalStory") as string)?.trim() || "",
    industryBelief: (formData.get("industryBelief") as string)?.trim() || "",
    clientsFeedback: (formData.get("clientsFeedback") as string)?.trim() || "",
    submittedAt: new Date(),
  };

  await prisma.businessContextIntake.upsert({
    where: { clientProfileId: session.clientProfileId },
    update: data,
    create: {
      clientProfileId: session.clientProfileId,
      businessName: "",
      ...data,
    },
  });

  revalidatePath("/social/profile");
  return { success: true };
}

export async function updateSocialIntakeAction(
  _prev: { error?: string; success?: boolean },
  formData: FormData
): Promise<{ error?: string; success?: boolean }> {
  const session = await requireAuth("client");
  await logActivity(session.clientProfileId, "Updated their social media details");
  if (!session.clientProfileId) return { error: "Not authorised." };

  const data = {
    primaryPlatform: (formData.get("primaryPlatform") as string)?.trim() || "",
    currentFollowers: (formData.get("currentFollowers") as string)?.trim() || "",
    contentGoal: (formData.get("contentGoal") as string)?.trim() || "",
    targetAudience: (formData.get("targetAudience") as string)?.trim() || "",
    brandVoice: (formData.get("brandVoice") as string)?.trim() || "",
    contentChallenges: (formData.get("contentChallenges") as string)?.trim() || "",
    postingFrequency: (formData.get("postingFrequency") as string)?.trim() || "",
    submittedAt: new Date(),
  };

  await prisma.socialMediaContextIntake.upsert({
    where: { clientProfileId: session.clientProfileId },
    update: data,
    create: {
      clientProfileId: session.clientProfileId,
      ...data,
    },
  });

  revalidatePath("/social/profile");
  return { success: true };
}
