"use server";

import { requireAuth } from "@/lib/auth";
import { completeOnboardingStep, clientBookedFirstCall } from "@/lib/onboarding";
import { revalidatePath } from "next/cache";

export async function markStepSeenAction(step: 1 | 2) {
  const session = await requireAuth("client");
  if (!session.clientProfileId) return;
  await completeOnboardingStep(session.clientProfileId, step);
  revalidatePath("/home");
  revalidatePath("/social/overview");
}

export async function markCallBookedAction() {
  const session = await requireAuth("client");
  if (!session.clientProfileId) return;
  await clientBookedFirstCall(session.clientProfileId);
  revalidatePath("/home");
  revalidatePath("/social/overview");
}
