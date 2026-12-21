"use server";

import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function scheduleCallAction(clientId: string, formData: FormData) {
  await requireAuth("founder");

  const title = (formData.get("title") as string)?.trim();
  const scheduledAt = formData.get("scheduledAt") as string;

  if (!title || !scheduledAt) return { error: "Title and date are required." };
  const rawMeet = (formData.get("meetUrl") as string)?.trim();
  const meetUrl = rawMeet ? (/^https?:\/\//i.test(rawMeet) ? rawMeet : `https://${rawMeet}`) : null;

  await prisma.call.create({
    data: {
      clientProfileId: clientId,
      title,
      scheduledAt: new Date(scheduledAt),
      meetUrl,
    },
  });

  revalidatePath(`/clients/${clientId}`);
  revalidatePath("/meetings", "page");
  return { success: true };
}

export async function saveCallNotesAction(
  clientId: string,
  callId: string,
  formData: FormData
) {
  await requireAuth("founder");

  const transcript = (formData.get("transcript") as string)?.trim() || null;
  const summaryContent = (formData.get("summaryContent") as string)?.trim() || null;
  const keyDecisions = (formData.get("keyDecisions") as string)?.trim() || null;
  const nextSteps = (formData.get("nextSteps") as string)?.trim() || null;
  const completedAt = formData.get("completedAt") as string;
  const notesUrl = (formData.get("notesUrl") as string)?.trim() || null;
  const tasksRaw = (formData.get("tasks") as string)?.trim() || "";

  await prisma.call.update({
    where: { id: callId },
    data: {
      transcript,
      summaryContent,
      keyDecisions,
      nextSteps,
      notesUrl,
      summaryStatus: summaryContent ? "complete" : "pending",
      completedAt: completedAt ? new Date(completedAt) : new Date(),
    },
  });

  // Create tasks from the tasks textarea (one per line)
  if (tasksRaw) {
    const lines = tasksRaw.split("\n").map((l) => l.trim()).filter(Boolean);
    if (lines.length > 0) {
      await prisma.task.createMany({
        data: lines.map((title) => ({
          clientProfileId: clientId,
          title,
          category: "session",
          priority: "medium",
          assignedTo: "founder",
          source: "call_notes",
        })),
      });
    }
  }

  revalidatePath(`/clients/${clientId}`);
  revalidatePath("/session-notes", "page");
  revalidatePath("/tasks", "page");
  return { success: true };
}

export async function saveRecurringCallAction(clientId: string, formData: FormData): Promise<{ error?: string }> {
  await requireAuth("founder");
  const weekdayRaw = formData.get("callWeekday") as string;
  const time = ((formData.get("callTime") as string) ?? "").trim();
  const cadence = (formData.get("callCadence") as string) === "monthly" ? "monthly" : "weekly";
  const meet = ((formData.get("callMeetUrl") as string) ?? "").trim();
  const booking = ((formData.get("callBookingUrl") as string) ?? "").trim();
  if (!weekdayRaw && !time) {
    // Clearing the fields removes the recurring call
    await prisma.clientProfile.update({ where: { id: clientId }, data: { callWeekday: null, callTime: null, callCadence: null, callMeetUrl: meet || null, callBookingUrl: booking || null } });
  } else {
    const weekday = Number(weekdayRaw);
    if (!Number.isInteger(weekday) || weekday < 0 || weekday > 6 || !/^\d{1,2}:\d{2}$/.test(time)) return { error: "Pick a day and a time." };
    await prisma.clientProfile.update({ where: { id: clientId }, data: { callWeekday: weekday, callTime: time, callCadence: cadence, callMeetUrl: meet || null, callBookingUrl: booking || null } });
  }
  revalidatePath(`/clients/${clientId}`);
  revalidatePath("/home");
  revalidatePath("/social/overview");
  return {};
}
