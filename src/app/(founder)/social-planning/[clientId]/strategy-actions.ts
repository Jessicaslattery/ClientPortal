"use server";

import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function saveStrategyAction(
  clientProfileId: string,
  monthNumber: number,
  year: number,
  data: {
    contentPillars?: string;
    brandVoiceNotes?: string;
    storyOutlines?: string;
    dailyPostingGuide?: string;
    socialAudit?: string;
    analyticReport?: string;
    businessAudit?: string;
    competitorAudit?: string;
  }
) {
  await requireAuth("founder");

  await prisma.socialPlan.upsert({
    where: { clientProfileId_monthNumber_year: { clientProfileId, monthNumber, year } },
    update: { ...data },
    create: { clientProfileId, monthNumber, year, status: "draft", ...data },
  });

  revalidatePath(`/social-planning/${clientProfileId}`);
}

export async function publishStrategyAction(
  clientProfileId: string,
  monthNumber: number,
  year: number
) {
  await requireAuth("founder");

  const plan = await prisma.socialPlan.upsert({
    where: { clientProfileId_monthNumber_year: { clientProfileId, monthNumber, year } },
    update: { status: "published", publishedAt: new Date() },
    create: { clientProfileId, monthNumber, year, status: "published", publishedAt: new Date() },
  });

  // Auto-create client tasks from the published plan — delete existing ones for this month first
  await prisma.task.deleteMany({
    where: { clientProfileId, source: "social-plan", monthNumber, weekNumber: year },
  });

  const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const monthName = `${MONTHS[monthNumber - 1]} ${year}`;
  const dueDate = new Date(year, monthNumber - 1, 1);

  const tasksToCreate: Array<{ title: string; category: string }> = [
    { title: `Review your ${monthName} social plan`, category: "Social" },
  ];
  if (plan.storyOutlines) {
    tasksToCreate.push({ title: `Create your stories — ${monthName}`, category: "Social" });
  }
  if (plan.dailyPostingGuide) {
    tasksToCreate.push({ title: `Follow your daily posting guide — ${monthName}`, category: "Social" });
  }

  for (const t of tasksToCreate) {
    await prisma.task.create({
      data: {
        title: t.title,
        category: t.category,
        clientProfileId,
        assignedTo: "client",
        owner: "Strategist",
        source: "social-plan",
        priority: "medium",
        dueDate,
        monthNumber,
        weekNumber: year,
      },
    });
  }

  revalidatePath(`/social-planning/${clientProfileId}`);
  revalidatePath(`/tasks`);
}

export async function unpublishStrategyAction(
  clientProfileId: string,
  monthNumber: number,
  year: number
) {
  await requireAuth("founder");

  await prisma.socialPlan.updateMany({
    where: { clientProfileId, monthNumber, year },
    data: { status: "draft", publishedAt: null },
  });

  revalidatePath(`/social-planning/${clientProfileId}`);
}

export async function saveClientProfileFieldsAction(
  clientProfileId: string,
  data: { brandProfile?: string; socialGoals?: string }
) {
  await requireAuth("founder");
  await prisma.clientProfile.update({
    where: { id: clientProfileId },
    data,
  });
  revalidatePath(`/social-planning/${clientProfileId}`);
}
