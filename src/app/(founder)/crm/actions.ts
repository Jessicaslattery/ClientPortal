"use server";

import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function createLeadAction(
  _prev: { error?: string; success?: boolean },
  formData: FormData
): Promise<{ error?: string; success?: boolean }> {
  await requireAuth("founder");

  const name = (formData.get("name") as string)?.trim();
  const businessName = (formData.get("businessName") as string)?.trim() || "";
  const industry = (formData.get("industry") as string)?.trim() || "";
  const email = (formData.get("email") as string)?.trim() || "";
  const instagram = (formData.get("instagram") as string)?.trim() || null;
  const phone = (formData.get("phone") as string)?.trim() || null;
  const assignedTo = (formData.get("assignedTo") as string)?.trim() || "Jess";

  if (!name) return { error: "Name is required." };

  await prisma.lead.create({
    data: { name, businessName, industry, email, instagram, phone, assignedTo },
  });

  revalidatePath("/crm");
  return { success: true };
}

export async function updateLeadStatusAction(id: string, status: string) {
  await requireAuth("founder");
  await prisma.lead.update({ where: { id }, data: { status } });
  revalidatePath("/crm");
}

export async function updateLeadNotesAction(id: string, notes: string) {
  await requireAuth("founder");
  await prisma.lead.update({ where: { id }, data: { notes } });
  revalidatePath("/crm");
}

export async function deleteLeadAction(id: string) {
  await requireAuth("founder");
  await prisma.lead.delete({ where: { id } });
  revalidatePath("/crm");
}
