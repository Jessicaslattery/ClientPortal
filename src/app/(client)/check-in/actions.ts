"use server";

import { requireAuth } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { prisma } from "@/lib/db";
import { getWeekStart } from "@/lib/healthScore";
import { revalidatePath } from "next/cache";
import { notifyWin } from "@/lib/onboarding";
import { redirect } from "next/navigation";

type State = { error: string };

function getCurrentWeekStart() {
  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay() + 1);
  weekStart.setHours(0, 0, 0, 0);
  return weekStart;
}


async function winFromCheckIn(clientProfileId: string, text: string) {
  const t = text.trim();
  if (!t) return;
  await prisma.clientWin.create({ data: { clientProfileId, title: t.slice(0, 200), description: t.length > 200 ? t : null, category: "check-in" } }).catch(() => {});
  await notifyWin(clientProfileId, t, true);
}

export async function submitSocialCheckIn(
  clientProfileId: string,
  _prev: State,
  formData: FormData
): Promise<State> {
  const session = await requireAuth("client");
  await logActivity(session.clientProfileId, "Submitted their weekly check-in");
  if (session.clientProfileId !== clientProfileId) return { error: "Not authorised." };

  const weekStart = getCurrentWeekStart();
  const existing = await prisma.checkIn.findFirst({ where: { clientProfileId, createdAt: { gte: weekStart } } });
  if (existing) return { error: "You have already submitted a check-in this week." };

  const str = (key: string) => (formData.get(key) as string)?.trim() ?? "";
  const num = (key: string) => parseInt(formData.get(key) as string, 10);

  const confidenceScore = num("confidenceScore");
  const answers: Record<string, unknown> = {
    postsFromPlan: num("postsFromPlan"),
    storyDays: num("storyDays"),
    skippedOrChanged: str("skippedOrChanged"),
    bestPost: str("bestPost"),
    hardPost: str("hardPost"),
    followerChange: num("followerChange"),
    dmsFromSocial: num("dmsFromSocial"),
    salesCallsFromSocial: num("salesCallsFromSocial"),
    clientsFromSocial: num("clientsFromSocial"),
    nextWeekHighlights: str("nextWeekHighlights"),
    contentWins: str("contentWins"),
    monthlyCallQuestions: str("monthlyCallQuestions"),
    confidenceScore: isNaN(confidenceScore) ? 7 : confidenceScore,
  };

  const profile = await prisma.clientProfile.findUnique({
    where: { id: clientProfileId },
    select: { currentMonth: true, currentWeek: true },
  });

  await prisma.$transaction([
    prisma.checkIn.create({
      data: {
        clientProfileId,
        monthNumber: profile?.currentMonth ?? 1,
        weekNumber: profile?.currentWeek ?? 1,
        completed: str("bestPost") || "see full check-in",
        notCompleted: str("skippedOrChanged") || "none",
        shifted: str("nextWeekHighlights") || "none",
        stuck: str("hardPost") || "none",
        energyScore: isNaN(confidenceScore) ? 7 : confidenceScore,
        energyNote: `Confidence: ${isNaN(confidenceScore) ? 7 : confidenceScore}/10`,
        bottleneck: null,
        clientExperience: null,
        callNotes: str("monthlyCallQuestions") || null,
        preCallNote: null,
      },
    }),
    prisma.questionnaireResponse.create({
      data: {
        clientProfileId,
        type: "social_check_in",
        answersJson: JSON.stringify(answers),
      },
    }),
  ]);

  await winFromCheckIn(clientProfileId, str("contentWins"));
  revalidatePath("/check-in");
  revalidatePath("/home");
  redirect("/check-in");
}

export async function submitConsultingCheckIn(
  clientProfileId: string,
  _prev: State,
  formData: FormData
): Promise<State> {
  const session = await requireAuth("client");
  await logActivity(session.clientProfileId, "Submitted their weekly check-in");
  if (session.clientProfileId !== clientProfileId) return { error: "Not authorised." };

  const weekStart = getCurrentWeekStart();
  const existing = await prisma.checkIn.findFirst({ where: { clientProfileId, createdAt: { gte: weekStart } } });
  if (existing) return { error: "You have already submitted a check-in this week." };

  const str = (key: string) => (formData.get(key) as string)?.trim() ?? "";
  const num = (key: string) => { const v = parseInt(formData.get(key) as string, 10); return isNaN(v) ? 0 : v; };

  const energyScore = num("energyScore") || 7;
  const answers: Record<string, unknown> = {
    revenue: num("revenue"),
    leads: num("leads"),
    callsBooked: num("callsBooked"),
    callsConverted: num("callsConverted"),
    currentClients: num("currentClients"),
    newClientsDetail: str("newClientsDetail"),
    cancellationsDetail: str("cancellationsDetail"),
    contentPieces: num("contentPieces"),
    storyDays: num("storyDays"),
    dmsFromSocial: num("dmsFromSocial"),
    followerChange: num("followerChange"),
    bestPost: str("bestPost"),
    deliveryHours: num("deliveryHours"),
    adminHours: num("adminHours"),
    energyScore,
    biggestWin: str("biggestWin"),
    biggestBlock: str("biggestBlock"),
    tasksCompleted: str("tasksCompleted"),
    tasksNotDoneReason: str("tasksNotDoneReason"),
    mainCallTopic: str("mainCallTopic"),
    upcomingHighlights: str("upcomingHighlights"),
  };

  const profile = await prisma.clientProfile.findUnique({
    where: { id: clientProfileId },
    select: { currentMonth: true, currentWeek: true },
  });

  const scorecardWeekStart = getWeekStart();
  const flt = (key: string) => { const v = parseFloat(formData.get(key) as string); return isNaN(v) ? null : v; };

  await prisma.$transaction([
    prisma.checkIn.create({
      data: {
        clientProfileId,
        monthNumber: profile?.currentMonth ?? 1,
        weekNumber: profile?.currentWeek ?? 1,
        completed: str("tasksCompleted"),
        notCompleted: str("tasksNotDoneReason") || "none",
        shifted: str("biggestWin"),
        stuck: str("biggestBlock"),
        energyScore,
        energyNote: `Energy: ${energyScore}/10`,
        bottleneck: str("biggestBlock") || null,
        clientExperience: null,
        callNotes: str("mainCallTopic") || null,
        preCallNote: null,
      },
    }),
    prisma.weeklyScorecard.upsert({
      where: { clientProfileId_weekStart: { clientProfileId, weekStart: scorecardWeekStart } },
      create: {
        clientProfileId,
        weekStart: scorecardWeekStart,
        revenue:          flt("revenue"),
        leads:            num("leads") || null,
        callsBooked:      num("callsBooked") || null,
        callsConverted:   num("callsConverted") || null,
        currentClients:   num("currentClients") || null,
        contentPieces:    num("contentPieces") || null,
        contentEnquiries: num("dmsFromSocial") || null,
        followerGrowth:   num("followerChange") || null,
        hoursWorked:      (num("deliveryHours") + num("adminHours")) || null,
        energyScore:      energyScore,
        biggestWin:       str("biggestWin") || null,
        biggestBlock:     str("biggestBlock") || null,
        bestPerformingPost: str("bestPost") || null,
      },
      update: {
        revenue:          flt("revenue"),
        leads:            num("leads") || null,
        callsBooked:      num("callsBooked") || null,
        callsConverted:   num("callsConverted") || null,
        currentClients:   num("currentClients") || null,
        contentPieces:    num("contentPieces") || null,
        contentEnquiries: num("dmsFromSocial") || null,
        followerGrowth:   num("followerChange") || null,
        hoursWorked:      (num("deliveryHours") + num("adminHours")) || null,
        energyScore:      energyScore,
        biggestWin:       str("biggestWin") || null,
        biggestBlock:     str("biggestBlock") || null,
        bestPerformingPost: str("bestPost") || null,
      },
    }),
    prisma.questionnaireResponse.create({
      data: {
        clientProfileId,
        type: "consulting_check_in",
        answersJson: JSON.stringify(answers),
      },
    }),
  ]);

  await winFromCheckIn(clientProfileId, str("biggestWin"));
  revalidatePath("/check-in");
  revalidatePath("/home");
  redirect("/check-in");
}

export async function submitCheckIn(
  clientProfileId: string,
  monthNumber: number,
  weekNumber: number,
  _prev: State,
  formData: FormData
): Promise<State> {
  const session = await requireAuth("client");
  await logActivity(session.clientProfileId, "Submitted their weekly check-in");

  if (session.clientProfileId !== clientProfileId) {
    return { error: "Not authorised." };
  }

  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay() + 1);
  weekStart.setHours(0, 0, 0, 0);

  const existing = await prisma.checkIn.findFirst({
    where: { clientProfileId, createdAt: { gte: weekStart } },
  });

  if (existing) {
    return { error: "You have already submitted a check-in this week." };
  }

  const completed        = (formData.get("completed") as string)?.trim();
  const notCompleted     = (formData.get("notCompleted") as string)?.trim();
  const shifted          = (formData.get("shifted") as string)?.trim();
  const stuck            = (formData.get("stuck") as string)?.trim();
  const energyScore      = parseInt(formData.get("energyScore") as string, 10);
  const energyNote       = (formData.get("energyNote") as string)?.trim();
  const bottleneck       = (formData.get("bottleneck") as string)?.trim();
  const clientExperience = (formData.get("clientExperience") as string)?.trim();
  const callNotes        = (formData.get("callNotes") as string)?.trim();
  const preCallNote      = (formData.get("preCallNote") as string)?.trim();

  if (!completed || !notCompleted || !shifted || !stuck || !energyNote || !bottleneck || !clientExperience || !callNotes) {
    return { error: "Please complete all required fields." };
  }

  await prisma.checkIn.create({
    data: {
      clientProfileId,
      monthNumber,
      weekNumber,
      completed,
      notCompleted,
      shifted,
      stuck,
      energyScore: isNaN(energyScore) ? 7 : energyScore,
      energyNote,
      bottleneck,
      clientExperience,
      callNotes,
      preCallNote: preCallNote || null,
    },
  });

  revalidatePath("/check-in");
  revalidatePath("/home");
  revalidatePath("/check-ins", "page");
  redirect("/check-in");
}
