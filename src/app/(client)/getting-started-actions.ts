"use server";

import { requireAuth } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { completeOnboardingStep, clientBookedFirstCall } from "@/lib/onboarding";

export async function markStepSeenAction(step: 1 | 2) {
  const session = await requireAuth("client");
  if (!session.clientProfileId) return;
  await completeOnboardingStep(session.clientProfileId, step);
  await logActivity(session.clientProfileId, step === 1 ? "Watched the welcome video" : "Watched the app walkthrough");
}

export async function markCallBookedAction() {
  const session = await requireAuth("client");
  if (!session.clientProfileId) return;
  await clientBookedFirstCall(session.clientProfileId);
}
