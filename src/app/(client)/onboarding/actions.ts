"use server";

import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { generateOnboardingContext } from "@/lib/agent";
import { logActivity } from "@/lib/activity";
import { afterOnboardingQuestionnaire } from "@/lib/onboarding";
import { ONBOARDING_PARTS, partsFor, partType } from "@/lib/onboardingParts";
import { clientHasSocials } from "@/lib/content";

// Collect all form fields into a JSON object
function collectFormData(formData: FormData): Record<string, string | boolean> {
  const result: Record<string, string | boolean> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string") {
      if (value === "true") result[key] = true;
      else if (value.trim()) result[key] = value.trim();
    }
  }
  return result;
}

export async function submitSocialOnboarding(
  _prev: { error?: string },
  formData: FormData
): Promise<{ error?: string }> {
  const session = await requireAuth("client");
  const cid = session.clientProfileId;
  if (!cid) return { error: "Client profile not found." };

  const answers = collectFormData(formData);

  await prisma.questionnaireResponse.create({
    data: {
      clientProfileId: cid,
      type: "social_onboarding",
      answersJson: JSON.stringify(answers),
    },
  });

  // Map key fields to BusinessContextIntake for AI context generation
  const str = (key: string) => (answers[key] as string) ?? "";
  await prisma.businessContextIntake.upsert({
    where: { clientProfileId: cid },
    update: {
      whatTheyDo: str("businessDescription"),
      whoTheyServe: str("idealClientProfile"),
      biggestChallenge: str("socialFrustration"),
      goalOne: str("primarySocialGoal"),
      goalTwo: str("successMilestones"),
      successIn6Months: str("successMilestones"),
      submittedAt: new Date(),
    },
    create: {
      clientProfileId: cid,
      whatTheyDo: str("businessDescription"),
      whoTheyServe: str("idealClientProfile"),
      biggestChallenge: str("socialFrustration"),
      goalOne: str("primarySocialGoal"),
      goalTwo: str("successMilestones"),
      successIn6Months: str("successMilestones"),
      submittedAt: new Date(),
    },
  });

  // Update profile with any direct fields
  const updates: Record<string, string> = {};
  if (str("mobile")) updates.phone = str("mobile");
  if (str("instagram")) updates.instagram = str("instagram");
  if (str("website")) updates.website = str("website");
  if (Object.keys(updates).length > 0) {
    await prisma.clientProfile.update({ where: { id: cid }, data: updates });
  }

  try { await generateOnboardingContext(cid); } catch { /* don't fail */ }

  await prisma.clientProfile.update({
    where: { id: cid },
    data: { onboardingComplete: true },
  });

  await afterOnboardingQuestionnaire(cid, "onboarding");
  redirect("/home");
}

export async function submitConsultingOnboarding(
  _prev: { error?: string },
  formData: FormData
): Promise<{ error?: string }> {
  const session = await requireAuth("client");
  const cid = session.clientProfileId;
  if (!cid) return { error: "Client profile not found." };

  const part = String(formData.get("part") ?? "");
  if (!ONBOARDING_PARTS.some((p) => p.id === part)) return { error: "Unknown section." };
  formData.delete("part");
  const answers = collectFormData(formData);

  await logActivity(cid, `Saved onboarding section: ${ONBOARDING_PARTS.find((x) => x.id === part)?.title ?? part}`);

  // Save this part on its own (replacing any earlier save of the same part)
  await prisma.questionnaireResponse.deleteMany({ where: { clientProfileId: cid, type: partType(part) } });
  await prisma.questionnaireResponse.create({
    data: { clientProfileId: cid, type: partType(part), answersJson: JSON.stringify(answers) },
  });

  // Merge every saved part into one set of answers
  const rows = await prisma.questionnaireResponse.findMany({
    where: { clientProfileId: cid, type: { startsWith: "consulting_onboarding_" } },
  });
  const merged: Record<string, string | boolean> = {};
  for (const r of rows) {
    try { Object.assign(merged, JSON.parse(r.answersJson)); } catch { /* skip bad row */ }
  }
  const donePartIds = new Set(rows.map((r) => r.type.replace("consulting_onboarding_", "")));
  const complete = partsFor(await clientHasSocials(cid)).every((p) => donePartIds.has(p.id));

  const str = (key: string) => (merged[key] as string) ?? "";
  const data = {
    whatTheyDo: str("businessDescription"),
    whoTheyServe: str("idealClientProfile"),
    currentRevenue: str("avgMonthlyRevenue"),
    biggestChallenge: str("biggestBottleneck"),
    whatTheyTried: str("whatTried"),
    teamSituation: str("teamList"),
    goalOne: str("primaryGoal") || str("firstPriority"),
    goalTwo: str("vision12Months"),
    successIn6Months: str("win6Months"),
  };
  await prisma.businessContextIntake.upsert({
    where: { clientProfileId: cid },
    update: data,
    create: { clientProfileId: cid, ...data },
  });

  const updates: Record<string, string> = {};
  if (str("mobile")) updates.phone = str("mobile");
  if (str("instagram")) updates.instagram = str("instagram");
  if (str("website")) updates.website = str("website");
  if (Object.keys(updates).length > 0) {
    await prisma.clientProfile.update({ where: { id: cid }, data: updates });
  }

  if (complete) {
    await prisma.businessContextIntake.update({ where: { clientProfileId: cid }, data: { submittedAt: new Date() } });
    await prisma.questionnaireResponse.deleteMany({ where: { clientProfileId: cid, type: "consulting_onboarding" } });
    await prisma.questionnaireResponse.create({
      data: { clientProfileId: cid, type: "consulting_onboarding", answersJson: JSON.stringify(merged) },
    });
    try { await generateOnboardingContext(cid); } catch { /* don't fail */ }
    await prisma.clientProfile.update({ where: { id: cid }, data: { onboardingComplete: true } });
    await afterOnboardingQuestionnaire(cid, "onboarding");
    redirect("/home");
  }

  redirect("/onboarding");
}

export async function submitOnboardingAction(
  _prev: { error?: string; success?: string },
  formData: FormData
): Promise<{ error?: string; success?: string }> {
  const session = await requireAuth("client");
  const cid = session.clientProfileId;
  if (!cid) return { error: "Client profile not found." };

  const str = (key: string) => (formData.get(key) as string)?.trim() || "";

  const data = {
    whatTheyDo: str("businessDescription") || str("whatTheyDo"),
    whoTheyServe: str("targetAudience") || str("whoTheyServe"),
    currentRevenue: str("currentRevenue"),
    revenueGoal: str("revenueGoal"),
    biggestChallenge: str("biggestRevenueChallenge") || str("biggestChallenge"),
    whatIsWorking: str("bestPerformingContent") || str("whatIsWorking"),
    whatIsNot: str("contentChallenges") || str("whatIsNot"),
    contentPlatforms: str("currentMarketingChannels") || str("contentPlatforms"),
    biggestPersonalBlock: str("founderWeaknesses") || str("biggestPersonalBlock"),
    goalOne: str("programmeGoal1") || str("goalOne"),
    goalTwo: str("programmeGoal2") || str("goalTwo"),
    goalThree: str("programmeGoal3") || str("goalThree"),
    successIn6Months: str("successLooksLike") || str("successIn6Months"),
    submittedAt: new Date(),
  };

  await prisma.businessContextIntake.upsert({
    where: { clientProfileId: cid },
    update: data,
    create: { clientProfileId: cid, ...data },
  });

  try {
    await generateOnboardingContext(cid);
  } catch {
    // Don't fail the form submission if AI fails
  }

  await prisma.clientProfile.update({
    where: { id: cid },
    data: { onboardingComplete: true },
  });

  await afterOnboardingQuestionnaire(cid, "onboarding");
  redirect("/home");
}

export async function submitSocialMediaIntake(
  _prev: { error?: string; success?: string },
  formData: FormData
): Promise<{ error?: string; success?: string }> {
  const session = await requireAuth("client");
  const cid = session.clientProfileId;
  if (!cid) return { error: "Client profile not found." };

  const str = (key: string) => (formData.get(key) as string)?.trim() || "";

  await prisma.socialMediaContextIntake.upsert({
    where: { clientProfileId: cid },
    update: {
      primaryPlatform: str("primaryPlatform"),
      currentFollowers: str("currentFollowers"),
      contentGoal: str("contentGoal"),
      targetAudience: str("targetAudience"),
      topPerformingContent: str("topPerformingContent"),
      contentChallenges: str("contentChallenges"),
      brandVoice: str("brandVoice"),
      competitorAccounts: str("competitorAccounts"),
      postingFrequency: str("postingFrequency"),
      contentCreationTime: str("contentCreationTime"),
      submittedAt: new Date(),
    },
    create: {
      clientProfileId: cid,
      primaryPlatform: str("primaryPlatform"),
      currentFollowers: str("currentFollowers"),
      contentGoal: str("contentGoal"),
      targetAudience: str("targetAudience"),
      topPerformingContent: str("topPerformingContent"),
      contentChallenges: str("contentChallenges"),
      brandVoice: str("brandVoice"),
      competitorAccounts: str("competitorAccounts"),
      postingFrequency: str("postingFrequency"),
      contentCreationTime: str("contentCreationTime"),
      submittedAt: new Date(),
    },
  });

  return { success: "Questionnaire saved." };
}
