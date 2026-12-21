"use server";

import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

const ALLOWED = new Set([
  "email:invite:subject",
  "email:invite:body",
  "email:invite:after",
  "email:invite:signoff",
  "legal:privacy",
  "legal:terms-consulting",
  "legal:terms-social",
]);

export async function saveContentAction(formData: FormData) {
  await requireAuth("founder");
  for (const [key, raw] of formData.entries()) {
    if (!ALLOWED.has(key) || typeof raw !== "string") continue;
    const value = raw.trim();
    if (!value) {
      await prisma.appContent.deleteMany({ where: { key } }); // blank = back to built-in default
    } else {
      await prisma.appContent.upsert({ where: { key }, create: { key, value }, update: { value } });
    }
  }
  revalidatePath("/settings");
  revalidatePath("/privacy");
  revalidatePath("/terms/consulting");
  revalidatePath("/terms/social");
}
