"use server";

import { requireAuth } from "@/lib/auth";
import { completeOnboardingStep, clientBookedFirstCall } from "@/lib/onboarding";

export async function markStepSeenAction(step: 1 | 2) {
  const session = await requireAuth("client");
  if (!session.clientProfileId) return;
  await completeOnboardingStep(session.clientProfileId, step);
}

export async function markCallBookedAction() {
  const session = await requireAuth("client");
  if (!session.clientProfileId) return;
  await clientBookedFirstCall(session.clientProfileId);
}
