"use server";

import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { syncConnection } from "@/lib/instagramSync";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const num = (f: FormData, k: string) => {
  const n = Number(str(f, k));
  return Number.isFinite(n) ? n : 0;
};

async function guard(clientId: string) {
  await requireAuth(["founder", "staff"]);
  revalidatePath(`/clients/${clientId}`);
  revalidatePath("/", "layout");
}

// Questionnaire answers: every answer is a text field; keys stay the same
export async function saveQuestionnaire(clientId: string, id: string, f: FormData) {
  await guard(clientId);
  const row = await prisma.questionnaireResponse.findFirst({ where: { id, clientProfileId: clientId } });
  if (!row) return;
  let existing: Record<string, unknown> = {};
  try { existing = JSON.parse(row.answersJson); } catch {}
  const next: Record<string, unknown> = { ...existing };
  for (const k of Object.keys(existing)) {
    if (f.has(`a:${k}`)) next[k] = str(f, `a:${k}`);
  }
  await prisma.questionnaireResponse.update({ where: { id }, data: { answersJson: JSON.stringify(next) } });
}

export async function deleteQuestionnaire(clientId: string, id: string) {
  await guard(clientId);
  await prisma.questionnaireResponse.deleteMany({ where: { id, clientProfileId: clientId } });
}

const SOCIAL_FIELDS = [
  "primaryPlatform", "currentFollowers", "contentGoal", "targetAudience", "topPerformingContent",
  "contentChallenges", "brandVoice", "competitorAccounts", "postingFrequency", "contentCreationTime",
] as const;

export async function saveSocialIntake(clientId: string, f: FormData) {
  await guard(clientId);
  const data: Record<string, string> = {};
  for (const k of SOCIAL_FIELDS) data[k] = str(f, k);
  await prisma.socialMediaContextIntake.upsert({
    where: { clientProfileId: clientId },
    create: { clientProfileId: clientId, ...data },
    update: data,
  });
}

export async function saveIdea(clientId: string, id: string | null, f: FormData) {
  await guard(clientId);
  const idea = str(f, "idea");
  if (!idea) return;
  const format = str(f, "format") || null;
  if (id) {
    await prisma.contentIdea.updateMany({ where: { id, clientProfileId: clientId }, data: { idea, format } });
  } else {
    await prisma.contentIdea.create({ data: { clientProfileId: clientId, idea, format } });
  }
}

export async function deleteIdea(clientId: string, id: string) {
  await guard(clientId);
  await prisma.contentIdea.deleteMany({ where: { id, clientProfileId: clientId } });
}

export async function saveAnalytics(clientId: string, id: string, f: FormData) {
  await guard(clientId);
  await prisma.contentAnalytics.updateMany({
    where: { id, clientProfileId: clientId },
    data: {
      platform: str(f, "platform"),
      reach: Math.round(num(f, "reach")),
      engagementRate: num(f, "engagementRate"),
      followerGrowth: Math.round(num(f, "followerGrowth")),
      topPost: str(f, "topPost"),
      topFormat: str(f, "topFormat"),
      insights: str(f, "insights"),
    },
  });
}

export async function deleteAnalytics(clientId: string, id: string) {
  await guard(clientId);
  await prisma.contentAnalytics.deleteMany({ where: { id, clientProfileId: clientId } });
}

export async function saveExpense(clientId: string, id: string | null, f: FormData) {
  await guard(clientId);
  const name = str(f, "name");
  if (!name) return;
  const amount = num(f, "amount");
  if (id) {
    await prisma.monthlyExpense.updateMany({ where: { id, clientProfileId: clientId }, data: { name, amount } });
  } else {
    await prisma.monthlyExpense.create({ data: { clientProfileId: clientId, name, amount } });
  }
}

export async function deleteExpense(clientId: string, id: string) {
  await guard(clientId);
  await prisma.monthlyExpense.deleteMany({ where: { id, clientProfileId: clientId } });
}

export async function saveIgHandle(clientId: string, f: FormData) {
  await guard(clientId);
  const igHandle = str(f, "igHandle").replace(/^@/, "") || null;
  await prisma.smsClientProfile.updateMany({ where: { clientProfileId: clientId }, data: { igHandle } });
}

// Disconnect Instagram (clears the stored token; the client can reconnect from their app)
export async function disconnectInstagram(clientId: string) {
  await guard(clientId);
  const sms = await prisma.smsClientProfile.findUnique({ where: { clientProfileId: clientId }, select: { id: true } });
  if (!sms) return;
  await prisma.instagramConnection.updateMany({
    where: { smsClientId: sms.id },
    data: { connected: false, accessToken: null, expiresAt: null },
  });
}

export async function syncInstagramNow(clientId: string) {
  await guard(clientId);
  const sms = await prisma.smsClientProfile.findUnique({
    where: { clientProfileId: clientId },
    select: { instagramConnection: { select: { id: true } } },
  });
  if (sms?.instagramConnection) await syncConnection(sms.instagramConnection.id);
}
