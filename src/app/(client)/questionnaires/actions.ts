"use server";

import { requireAuth } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { afterOnboardingQuestionnaire } from "@/lib/onboarding";
import { revalidatePath } from "next/cache";

export async function submitQuestionnaireAction(type: string, formData: FormData) {
  const session = await requireAuth("client");
  await logActivity(session.clientProfileId, "Saved a questionnaire");
  if (!session.clientProfileId) redirect("/login");

  const answers: Record<string, string> = {};
  formData.forEach((value, key) => {
    if (key !== "type") answers[key] = value.toString();
  });

  await prisma.questionnaireResponse.create({
    data: {
      clientProfileId: session.clientProfileId,
      type,
      answersJson: JSON.stringify(answers),
    },
  });

  if (["business_onboarding", "social_onboarding", "goal_setting", "social_goal_setting"].includes(type)) {
    await afterOnboardingQuestionnaire(session.clientProfileId, type.endsWith("goal_setting") ? "goal" : "onboarding");
  }

  revalidatePath("/questionnaires");
  redirect("/questionnaires");
}
