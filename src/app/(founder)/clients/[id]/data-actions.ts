"use server";

import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { computePercent } from "@/lib/goalProgress";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const optStr = (f: FormData, k: string) => str(f, k) || null;
const optInt = (f: FormData, k: string) => {
  const v = str(f, k);
  return v === "" ? null : Math.round(Number(v));
};
const optFloat = (f: FormData, k: string) => {
  const v = str(f, k);
  return v === "" ? null : Number(v);
};
const pct = (f: FormData, k: string) =>
  Math.max(0, Math.min(100, Math.round(Number(str(f, k)) || 0)));

async function guard(clientId: string) {
  await requireAuth(["founder", "staff"]);
  revalidatePath(`/clients/${clientId}`);
  revalidatePath("/home");
  revalidatePath("/goals");
  revalidatePath("/wins");
}

export async function saveGoal(clientId: string, goalId: string | null, f: FormData) {
  await guard(clientId);
  const data = {
    title: str(f, "title"),
    description: optStr(f, "description"),
    baselineNote: optStr(f, "baselineNote"),
    targetNote: optStr(f, "targetNote"),
    progressPercent: pct(f, "progressPercent"),
    status: str(f, "status") || "active",
    unit: optStr(f, "unit"),
    startValue: optFloat(f, "startValue"),
    currentValue: optFloat(f, "currentValue"),
    targetValue: optFloat(f, "targetValue"),
  };
  if (!data.title) return;
  if (data.targetValue !== null) {
    data.startValue = data.startValue ?? 0;
    data.currentValue = data.currentValue ?? data.startValue;
    data.progressPercent = computePercent(data.startValue, data.currentValue, data.targetValue) ?? data.progressPercent;
  } else {
    data.startValue = null;
    data.currentValue = null;
  }
  if (goalId) {
    const goal = await prisma.goal.findFirst({ where: { id: goalId, clientProfileId: clientId } });
    if (!goal) return;
    await prisma.goal.update({ where: { id: goalId }, data });
    if (goal.progressPercent !== data.progressPercent) {
      await prisma.goalProgressNote.create({
        data: { goalId, progress: data.progressPercent, note: optStr(f, "note") ?? "Updated by Jess" },
      });
    }
  } else {
    await prisma.goal.create({ data: { ...data, clientProfileId: clientId } });
  }
}

export async function deleteGoal(clientId: string, goalId: string) {
  await guard(clientId);
  await prisma.goal.deleteMany({ where: { id: goalId, clientProfileId: clientId } });
}

export async function saveWin(clientId: string, winId: string | null, f: FormData) {
  await guard(clientId);
  const title = str(f, "title");
  if (!title) return;
  const data = {
    title,
    description: optStr(f, "description"),
    category: str(f, "category") || "general",
  };
  if (winId) {
    await prisma.clientWin.updateMany({ where: { id: winId, clientProfileId: clientId }, data });
  } else {
    await prisma.clientWin.create({ data: { ...data, clientProfileId: clientId } });
  }
}

export async function deleteWin(clientId: string, winId: string) {
  await guard(clientId);
  await prisma.clientWin.deleteMany({ where: { id: winId, clientProfileId: clientId } });
}

export async function saveCheckIn(clientId: string, checkInId: string, f: FormData) {
  await guard(clientId);
  await prisma.checkIn.updateMany({
    where: { id: checkInId, clientProfileId: clientId },
    data: {
      completed: str(f, "completed"),
      notCompleted: str(f, "notCompleted"),
      shifted: str(f, "shifted"),
      stuck: str(f, "stuck"),
      energyScore: Math.max(1, Math.min(10, optInt(f, "energyScore") ?? 5)),
      energyNote: optStr(f, "energyNote"),
      bottleneck: optStr(f, "bottleneck"),
      callNotes: optStr(f, "callNotes"),
    },
  });
}

export async function deleteCheckIn(clientId: string, checkInId: string) {
  await guard(clientId);
  await prisma.checkIn.deleteMany({ where: { id: checkInId, clientProfileId: clientId } });
}

export async function saveScorecard(clientId: string, scorecardId: string, f: FormData) {
  await guard(clientId);
  await prisma.weeklyScorecard.updateMany({
    where: { id: scorecardId, clientProfileId: clientId },
    data: {
      revenue: optFloat(f, "revenue"),
      leads: optInt(f, "leads"),
      callsBooked: optInt(f, "callsBooked"),
      callsConverted: optInt(f, "callsConverted"),
      contentPieces: optInt(f, "contentPieces"),
      hoursWorked: optFloat(f, "hoursWorked"),
      energyScore: optInt(f, "energyScore"),
      currentClients: optInt(f, "currentClients"),
      biggestWin: optStr(f, "biggestWin"),
      biggestBlock: optStr(f, "biggestBlock"),
    },
  });
}

export async function deleteScorecard(clientId: string, scorecardId: string) {
  await guard(clientId);
  await prisma.weeklyScorecard.deleteMany({ where: { id: scorecardId, clientProfileId: clientId } });
}
