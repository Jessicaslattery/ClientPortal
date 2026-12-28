"use server";

import { requireAuth } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { computePercent, numOrNull } from "@/lib/goalProgress";

export async function addGoalProgressNoteAction(
  _prev: { error?: string; success?: boolean },
  formData: FormData
): Promise<{ error?: string; success?: boolean }> {
  const session = await requireAuth("client");
  await logActivity(session.clientProfileId, "Added a progress update to a goal");
  if (!session.clientProfileId) return { error: "Not authorised." };

  const goalId = formData.get("goalId") as string;
  const note = (formData.get("note") as string)?.trim();
  const progressRaw = (formData.get("progress") as string)?.trim();

  const goal = await prisma.goal.findFirst({
    where: { id: goalId, clientProfileId: session.clientProfileId },
  });
  if (!goal) return { error: "Goal not found." };
  if (!note) return { error: "Please add a note." };

  const nowValue = numOrNull(formData.get("currentValue"));
  const tracked = goal.targetValue !== null;
  let progress = progressRaw !== "" && progressRaw !== undefined
    ? Math.min(100, Math.max(0, parseInt(progressRaw)))
    : goal.progressPercent;
  if (tracked && nowValue !== null) progress = computePercent(goal.startValue, nowValue, goal.targetValue) ?? progress;

  await prisma.goalProgressNote.create({ data: { goalId, note, progress } });
  await prisma.goal.update({
    where: { id: goalId },
    data: { progressPercent: progress, ...(tracked && nowValue !== null ? { currentValue: nowValue } : {}) },
  });

  revalidatePath("/goals");
  return { success: true };
}

export async function addGoalAction(
  _prev: { error?: string; success?: boolean },
  formData: FormData
): Promise<{ error?: string; success?: boolean }> {
  const session = await requireAuth("client");
  await logActivity(session.clientProfileId, "Added a goal");
  if (!session.clientProfileId) return { error: "Not authorised." };

  const title = (formData.get("title") as string)?.trim();
  const description = (formData.get("description") as string)?.trim() || null;
  const targetNote = (formData.get("targetNote") as string)?.trim() || null;

  if (!title) return { error: "Goal title is required." };

  const unit = (formData.get("unit") as string)?.trim() || null;
  const startValue = numOrNull(formData.get("startValue"));
  const currentValue = numOrNull(formData.get("currentValue")) ?? startValue;
  const targetValue = numOrNull(formData.get("targetValue"));

  await prisma.goal.create({
    data: {
      clientProfileId: session.clientProfileId,
      title,
      description,
      targetNote,
      unit,
      startValue: targetValue !== null ? (startValue ?? 0) : null,
      currentValue: targetValue !== null ? (currentValue ?? 0) : null,
      targetValue,
      progressPercent: targetValue !== null ? (computePercent(startValue ?? 0, currentValue ?? 0, targetValue) ?? 0) : 0,
      status: "active",
    },
  });

  revalidatePath("/goals");
  return { success: true };
}

export async function editGoalAction(
  _prev: { error?: string; success?: boolean },
  formData: FormData
): Promise<{ error?: string; success?: boolean }> {
  const session = await requireAuth("client");
  await logActivity(session.clientProfileId, "Edited a goal");
  if (!session.clientProfileId) return { error: "Not authorised." };

  const goalId = formData.get("goalId") as string;
  const title = (formData.get("title") as string)?.trim();
  const description = (formData.get("description") as string)?.trim() || null;
  const targetNote = (formData.get("targetNote") as string)?.trim() || null;
  const progressRaw = (formData.get("progress") as string)?.trim();

  const goal = await prisma.goal.findFirst({
    where: { id: goalId, clientProfileId: session.clientProfileId },
  });
  if (!goal) return { error: "Goal not found." };
  if (!title) return { error: "Title is required." };

  const targetValue = numOrNull(formData.get("targetValue"));
  const unit = (formData.get("unit") as string)?.trim() || null;
  const startValue = numOrNull(formData.get("startValue"));
  const currentValue = numOrNull(formData.get("currentValue"));

  let progressPercent = progressRaw !== "" && progressRaw !== null
    ? Math.min(100, Math.max(0, parseInt(progressRaw) || 0))
    : goal.progressPercent;
  if (targetValue !== null) progressPercent = computePercent(startValue ?? 0, currentValue ?? startValue ?? 0, targetValue) ?? progressPercent;

  await prisma.goal.update({
    where: { id: goalId },
    data: {
      title, description, targetNote, progressPercent, unit,
      startValue: targetValue !== null ? (startValue ?? 0) : null,
      currentValue: targetValue !== null ? (currentValue ?? startValue ?? 0) : null,
      targetValue,
    },
  });

  revalidatePath("/goals");
  return { success: true };
}

export async function deleteGoalAction(goalId: string): Promise<void> {
  const session = await requireAuth("client");
  await logActivity(session.clientProfileId, "Deleted a goal");
  if (!session.clientProfileId) return;

  await prisma.goal.deleteMany({
    where: { id: goalId, clientProfileId: session.clientProfileId },
  });

  revalidatePath("/goals");
}
