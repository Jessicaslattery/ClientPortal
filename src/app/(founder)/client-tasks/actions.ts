"use server";

import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { notifyClientOfTask } from "@/lib/notify";

export async function createClientTaskAction(
  _prev: { error?: string; success?: boolean },
  formData: FormData
): Promise<{ error?: string; success?: boolean }> {
  await requireAuth("founder");

  const title = (formData.get("title") as string)?.trim();
  const clientProfileId = (formData.get("clientProfileId") as string)?.trim();
  const category = (formData.get("category") as string)?.trim() || "General";
  const priority = (formData.get("priority") as string) || "medium";
  const dueDateRaw = (formData.get("dueDate") as string)?.trim();
  const notes = (formData.get("notes") as string)?.trim() || null;

  if (!title) return { error: "Task title is required." };
  if (!clientProfileId) return { error: "Please select a client." };

  await prisma.task.create({
    data: {
      title,
      category,
      priority,
      assignedTo: "client",
      owner: "Client",
      source: "manual",
      notes,
      clientProfileId,
      dueDate: dueDateRaw ? new Date(dueDateRaw) : null,
    },
  });

  await notifyClientOfTask(clientProfileId, title);
  revalidatePath("/client-tasks");
  revalidatePath(`/clients/${clientProfileId}`);
  // Revalidate client-side tasks page so the client sees the new task immediately
  revalidatePath("/tasks", "page");
  return { success: true };
}

export async function completeClientTaskAction(taskId: string) {
  await requireAuth("founder");
  await prisma.task.update({
    where: { id: taskId },
    data: { completed: true, completedAt: new Date() },
  });
  revalidatePath("/client-tasks");
  revalidatePath("/tasks", "page");
}

export async function reopenClientTaskAction(taskId: string) {
  await requireAuth("founder");
  await prisma.task.update({
    where: { id: taskId },
    data: { completed: false, completedAt: null },
  });
  revalidatePath("/client-tasks");
  revalidatePath("/tasks", "page");
}

export async function deleteClientTaskAction(taskId: string) {
  await requireAuth("founder");
  await prisma.task.delete({ where: { id: taskId } });
  revalidatePath("/client-tasks");
  revalidatePath("/tasks", "page");
}
