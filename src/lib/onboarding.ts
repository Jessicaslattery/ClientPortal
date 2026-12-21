import { prisma } from "@/lib/db";

// Marks an onboarding step complete. Never un-ticks, so it is safe to call repeatedly.
export async function completeOnboardingStep(clientProfileId: string, step: number) {
  const existing = await prisma.onboardingStep.findFirst({ where: { clientProfileId, step } });
  if (existing) {
    if (existing.status === "complete") return;
    await prisma.onboardingStep.update({ where: { id: existing.id }, data: { status: "complete", completedAt: new Date() } });
  } else {
    await prisma.onboardingStep.create({ data: { clientProfileId, step, status: "complete", completedAt: new Date() } });
  }
}

// Ticks every step that can be worked out from real data. Steps 1, 2 and 5 stay manual.
export async function syncOnboardingSteps(clientProfileId: string): Promise<boolean> {
  const [profile, goals, calls, sms] = await Promise.all([
    prisma.clientProfile.findUnique({
      where: { id: clientProfileId },
      select: { email: true, businessContext_: { select: { submittedAt: true } }, socialMediaIntake: { select: { submittedAt: true } } },
    }),
    prisma.goal.count({ where: { clientProfileId } }),
    prisma.call.count({ where: { clientProfileId } }),
    prisma.smsClientProfile.findUnique({
      where: { clientProfileId },
      select: { igHandle: true, instagramConnection: { select: { connected: true } } },
    }),
  ]);
  if (!profile) return false;
  const todo: number[] = [];
  if (profile.businessContext_?.submittedAt || profile.socialMediaIntake?.submittedAt) todo.push(3, 4);
  if (goals > 0) todo.push(6);
  if (sms?.instagramConnection?.connected) todo.push(7);
  if (calls > 0) todo.push(8);
  for (const s of todo) await completeOnboardingStep(clientProfileId, s);
  return todo.length > 0;
}
