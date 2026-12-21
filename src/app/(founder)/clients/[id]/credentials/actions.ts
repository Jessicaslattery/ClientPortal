"use server";

import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function addCredentialAction(
  _prev: { error?: string; success?: boolean },
  formData: FormData
): Promise<{ error?: string; success?: boolean }> {
  await requireAuth("founder");
  const clientProfileId = formData.get("clientProfileId") as string;
  const platform = (formData.get("platform") as string)?.trim();
  const username = (formData.get("username") as string)?.trim();
  const password = (formData.get("password") as string)?.trim();
  const url = (formData.get("url") as string)?.trim() || null;
  const notes = (formData.get("notes") as string)?.trim() || null;

  if (!platform || !username || !password) return { error: "Platform, username and password are required." };

  await prisma.clientCredential.create({
    data: { clientProfileId, platform, username, password, url, notes },
  });

  revalidatePath(`/clients/${clientProfileId}`);
  return { success: true };
}

export async function updateCredentialAction(
  _prev: { error?: string; success?: boolean },
  formData: FormData
): Promise<{ error?: string; success?: boolean }> {
  await requireAuth("founder");
  const id = formData.get("id") as string;
  const platform = (formData.get("platform") as string)?.trim();
  const username = (formData.get("username") as string)?.trim();
  const password = (formData.get("password") as string)?.trim();
  const url = (formData.get("url") as string)?.trim() || null;
  const notes = (formData.get("notes") as string)?.trim() || null;
  const clientProfileId = formData.get("clientProfileId") as string;

  if (!platform || !username || !password) return { error: "Platform, username and password are required." };

  await prisma.clientCredential.update({
    where: { id },
    data: { platform, username, password, url, notes },
  });

  revalidatePath(`/clients/${clientProfileId}`);
  return { success: true };
}

export async function deleteCredentialAction(id: string, clientProfileId: string) {
  await requireAuth("founder");
  await prisma.clientCredential.delete({ where: { id } });
  revalidatePath(`/clients/${clientProfileId}`);
}
