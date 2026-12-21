import { prisma } from "@/lib/db";

export const CONSULTING_STEP_COUNT = 6;
export const SOCIAL_STEP_COUNT = 8;

export function stepCountFor(pkg?: string | null) {
  return pkg === "social" || pkg === "sms" ? SOCIAL_STEP_COUNT : CONSULTING_STEP_COUNT;
}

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

// Adds an entry to the founder's notification feed.
export async function notifyFounder(n: { kind: string; title: string; body?: string; link?: string; clientProfileId?: string }) {
  try {
    await prisma.notification.create({ data: n });
  } catch (e) {
    console.error("notifyFounder failed:", e);
  }
}

// Creates a to-do for the founder, once per (client, title).
export async function createFounderTask(clientProfileId: string, title: string, description: string) {
  const exists = await prisma.task.findFirst({ where: { clientProfileId, title, source: "onboarding" }, select: { id: true } });
  if (exists) return;
  await prisma.task.create({
    data: { clientProfileId, title, description, category: "Onboarding", priority: "high", assignedTo: "founder", owner: "Jess", source: "onboarding" },
  });
}

// Ticks every step that can be worked out from real data.
export async function syncOnboardingSteps(clientProfileId: string): Promise<boolean> {
  const [profile, goalCount, calls, sms, qrs] = await Promise.all([
    prisma.clientProfile.findUnique({
      where: { id: clientProfileId },
      select: { package: true, businessContext_: { select: { submittedAt: true } }, socialMediaIntake: { select: { submittedAt: true } } },
    }),
    prisma.goal.count({ where: { clientProfileId } }),
    prisma.call.count({ where: { clientProfileId } }),
    prisma.smsClientProfile.findUnique({
      where: { clientProfileId },
      select: { instagramConnection: { select: { connected: true } } },
    }),
    prisma.questionnaireResponse.findMany({ where: { clientProfileId }, select: { type: true } }),
  ]);
  if (!profile) return false;
  const types = new Set(qrs.map((q) => q.type));
  const igOk = !!sms?.instagramConnection?.connected;
  const todo: number[] = [];
  if (stepCountFor(profile.package) === CONSULTING_STEP_COUNT) {
    if (profile.businessContext_?.submittedAt || types.has("business_onboarding")) todo.push(3);
    if (types.has("goal_setting")) todo.push(4);
    if (igOk) todo.push(5);
    if (calls > 0) todo.push(6);
  } else {
    if (profile.businessContext_?.submittedAt || profile.socialMediaIntake?.submittedAt) todo.push(3, 4);
    if (goalCount > 0) todo.push(6);
    if (igOk) todo.push(7);
    if (calls > 0) todo.push(8);
  }
  for (const s of todo) await completeOnboardingStep(clientProfileId, s);
  return todo.length > 0;
}

async function nameOf(clientProfileId: string) {
  const c = await prisma.clientProfile.findUnique({ where: { id: clientProfileId }, select: { founderName: true, businessName: true } });
  return c ? `${c.founderName} (${c.businessName})` : "A client";
}

// Called when a consulting client submits the onboarding or goal-setting questionnaire.
export async function afterOnboardingQuestionnaire(clientProfileId: string, which: "onboarding" | "goal") {
  const who = await nameOf(clientProfileId);
  const label = which === "goal" ? "goal setting questionnaire" : "onboarding questionnaire";
  await completeOnboardingStep(clientProfileId, which === "goal" ? 4 : 3).catch(() => {});
  await createFounderTask(clientProfileId, `Read ${who.split(" (")[0]}'s ${label}`, `They just submitted it. Find the answers on their client profile.`).catch(() => {});
  await notifyFounder({
    kind: which === "goal" ? "goal-questionnaire" : "onboarding-questionnaire",
    title: `${who.split(" (")[0]} submitted their ${label}`,
    link: `/clients/${clientProfileId}`,
    clientProfileId,
  });
}

export async function notifyIgConnected(smsProfileClientId: string | null | undefined, username?: string) {
  if (!smsProfileClientId) return;
  const who = await nameOf(smsProfileClientId);
  await completeOnboardingStep(smsProfileClientId, 5).catch(() => {});
  await notifyFounder({
    kind: "instagram-connected",
    title: `${who.split(" (")[0]} connected Instagram${username ? ` (@${username})` : ""}`,
    link: `/clients/${smsProfileClientId}`,
    clientProfileId: smsProfileClientId,
  });
}

// Client says they've booked their first call.
export async function clientBookedFirstCall(clientProfileId: string) {
  const who = await nameOf(clientProfileId);
  await completeOnboardingStep(clientProfileId, 6).catch(() => {});
  await notifyFounder({
    kind: "call-booked",
    title: `${who.split(" (")[0]} booked their first call`,
    body: "Check your calendar for the time, and add it under Calls on their profile.",
    link: `/clients/${clientProfileId}`,
    clientProfileId,
  });
}
