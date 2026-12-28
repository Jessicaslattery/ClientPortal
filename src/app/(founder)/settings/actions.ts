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
  "onboarding:steps:consulting",
  "onboarding:steps:social",
  "onboarding:welcomeVideoUrl",
  "onboarding:walkthroughUrl",
  "onboarding:welcomeVideoUrl:consulting",
  "onboarding:welcomeVideoUrl:social",
  "onboarding:walkthroughUrl:consulting",
  "onboarding:walkthroughUrl:social",
  "onboarding:bookingUrl",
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

export async function saveLabelsAction(labels: Record<string, string>) {
  await requireAuth("founder");
  const clean: Record<string, string> = {};
  for (const [orig, next] of Object.entries(labels)) {
    if (typeof next === "string" && next.trim() && next.trim() !== orig) clean[orig] = next.trim();
  }
  if (Object.keys(clean).length === 0) {
    await prisma.appContent.deleteMany({ where: { key: "labels" } });
  } else {
    const value = JSON.stringify(clean);
    await prisma.appContent.upsert({ where: { key: "labels" }, create: { key: "labels", value }, update: { value } });
  }
  revalidatePath("/", "layout");
}

// Saves wording for ONE form without disturbing the other forms' wording.
// `edits` maps original text -> new text for every item shown on that form (blank = reset).
export async function saveFormWordingAction(edits: Record<string, string>) {
  await requireAuth("founder");
  const row = await prisma.appContent.findUnique({ where: { key: "labels" } });
  let current: Record<string, string> = {};
  try { current = row ? JSON.parse(row.value) : {}; } catch {}
  for (const [orig, next] of Object.entries(edits)) {
    const v = typeof next === "string" ? next.trim() : "";
    if (v && v !== orig) current[orig] = v;
    else delete current[orig];
  }
  if (Object.keys(current).length === 0) {
    await prisma.appContent.deleteMany({ where: { key: "labels" } });
  } else {
    const value = JSON.stringify(current);
    await prisma.appContent.upsert({ where: { key: "labels" }, create: { key: "labels", value }, update: { value } });
  }
  revalidatePath("/", "layout");
}

export async function savePackagesAction(list: { name: string; type: string; socials?: boolean }[]): Promise<{ error?: string }> {
  await requireAuth("founder");
  const seen = new Set<string>();
  const clean: { name: string; type: "consulting" | "sms"; socials?: boolean }[] = [];
  for (const p of list) {
    const name = (p.name ?? "").trim();
    if (!name) continue;
    if (seen.has(name.toLowerCase())) return { error: `"${name}" is listed twice.` };
    seen.add(name.toLowerCase());
    clean.push(p.type === "sms" ? { name, type: "sms" } : { name, type: "consulting", socials: p.socials !== false });
  }
  if (clean.length === 0) return { error: "Keep at least one package." };
  const value = JSON.stringify(clean);
  await prisma.appContent.upsert({ where: { key: "packages" }, create: { key: "packages", value }, update: { value } });
  revalidatePath("/settings");
  revalidatePath("/clients/new");
  return {};
}

export async function saveIntakeExtraQuestionsAction(list: { id: string; label: string; long: boolean }[]): Promise<{ error?: string }> {
  await requireAuth("founder");
  const clean = list
    .map((q, i) => ({ id: q.id || `q${Date.now()}${i}`, label: (q.label ?? "").trim(), long: !!q.long }))
    .filter((q) => q.label)
    .slice(0, 30);
  if (clean.length === 0) {
    await prisma.appContent.deleteMany({ where: { key: "intake:extra" } });
  } else {
    const value = JSON.stringify(clean);
    await prisma.appContent.upsert({ where: { key: "intake:extra" }, create: { key: "intake:extra", value }, update: { value } });
  }
  revalidatePath("/forms/first-intake");
  return {};
}
