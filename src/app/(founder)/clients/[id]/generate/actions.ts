"use server";

import { requireAuth } from "@/lib/auth";
import { generatePreCallBrief } from "@/lib/agent";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

type GenerateState = { error: string; success: string };

export async function generatePreCallBriefAction(
  clientProfileId: string,
  _prev: GenerateState,
  _formData: FormData
): Promise<GenerateState> {
  await requireAuth("founder");
  try {
    await generatePreCallBrief(clientProfileId);
    revalidatePath("/agent-workspace");
    revalidatePath("/dashboard");
    return { error: "", success: "Pre-call brief generated and sent to Agent Workspace." };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Generation failed.", success: "" };
  }
}

// ─── Week Controls ────────────────────────────────────────────────────────────

export async function advanceWeekAction(clientProfileId: string) {
  await requireAuth("founder");

  const profile = await prisma.clientProfile.findUniqueOrThrow({ where: { id: clientProfileId } });

  let newMonth = profile.currentMonth;
  let newWeek = profile.currentWeek;

  if (newWeek < 4) {
    newWeek += 1;
  } else {
    newWeek = 1;
    newMonth += 1;
  }

  await prisma.clientProfile.update({
    where: { id: clientProfileId },
    data: { currentWeek: newWeek, currentMonth: newMonth },
  });

  revalidatePath(`/clients/${clientProfileId}`);
}

export async function setPhaseAction(clientProfileId: string, formData: FormData) {
  await requireAuth("founder");

  const startDateStr = formData.get("startDate") as string;
  if (!startDateStr) return;

  const startDate = new Date(startDateStr);
  const now = new Date();
  const daysSinceStart = Math.max(0, Math.floor((now.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)));
  const totalWeeks = Math.floor(daysSinceStart / 7);
  const currentMonth = Math.floor(totalWeeks / 4) + 1;
  const currentWeek = (totalWeeks % 4) + 1;

  await prisma.clientProfile.update({
    where: { id: clientProfileId },
    data: { startDate, currentMonth, currentWeek },
  });

  revalidatePath(`/clients/${clientProfileId}`);
}

