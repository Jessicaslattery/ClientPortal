"use server";

import { requireAuth } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

const STAGES = ["scripting", "filming", "editing", "scheduled", "posted"] as const;

export async function createContentPiece(formData: FormData) {
  const session = await requireAuth("client");
  await logActivity(session.clientProfileId, "Added a content piece to the pipeline");
  if (!session.clientProfileId) redirect("/login");

  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  await prisma.contentPost.create({
    data: {
      clientProfileId: session.clientProfileId,
      month,
      contentType: (formData.get("contentType") as string) || "reel",
      topic: (formData.get("topic") as string) || "",
      hook: (formData.get("hook") as string) || "",
      planDetails: (formData.get("scriptOrSlides") as string) || "",
      shotList: (formData.get("shotList") as string) || null,
      caption: (formData.get("caption") as string) || null,
      notes: (formData.get("notes") as string) || null,
      mediaUrl: (formData.get("assetLink") as string) || null,
      publishedLink: (formData.get("publishedLink") as string) || null,
      account: (formData.get("account") as string) || null,
      pillarTag: (formData.get("pillar") as string) || null,
      funnel: (formData.get("funnelJob") as string) || "top",
      postDate: formData.get("publishDate")
        ? new Date(formData.get("publishDate") as string)
        : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      productionStage: "scripting",
      createdBy: "client",
      status: "todo",
    },
  });

  revalidatePath("/social/pipeline");
}

export async function updateContentPiece(id: string, formData: FormData) {
  const session = await requireAuth("client");
  if (!session.clientProfileId) redirect("/login");

  const existing = await prisma.contentPost.findFirst({
    where: { id, clientProfileId: session.clientProfileId },
  });
  if (!existing) return;

  await prisma.contentPost.update({
    where: { id },
    data: {
      contentType: (formData.get("contentType") as string) || existing.contentType,
      topic: (formData.get("topic") as string) || existing.topic,
      hook: (formData.get("hook") as string) || existing.hook,
      planDetails: (formData.get("scriptOrSlides") as string) ?? existing.planDetails,
      shotList: (formData.get("shotList") as string) ?? existing.shotList,
      caption: (formData.get("caption") as string) ?? existing.caption,
      notes: (formData.get("notes") as string) ?? existing.notes,
      mediaUrl: (formData.get("assetLink") as string) ?? existing.mediaUrl,
      publishedLink: (formData.get("publishedLink") as string) ?? existing.publishedLink,
      account: (formData.get("account") as string) ?? existing.account,
      pillarTag: (formData.get("pillar") as string) ?? existing.pillarTag,
      funnel: (formData.get("funnelJob") as string) || existing.funnel,
      postDate: formData.get("publishDate")
        ? new Date(formData.get("publishDate") as string)
        : existing.postDate,
      productionStage: (formData.get("productionStage") as string) || existing.productionStage,
      nextActionsJson: (formData.get("nextActionsJson") as string) ?? existing.nextActionsJson,
    },
  });

  revalidatePath("/social/pipeline");
}

export async function advanceStage(id: string) {
  const session = await requireAuth("client");
  await logActivity(session.clientProfileId, "Moved a content piece forward");
  if (!session.clientProfileId) redirect("/login");

  const piece = await prisma.contentPost.findFirst({
    where: { id, clientProfileId: session.clientProfileId },
    select: { productionStage: true },
  });
  if (!piece) return;

  const idx = STAGES.indexOf(piece.productionStage as typeof STAGES[number]);
  const next = STAGES[Math.min(idx + 1, STAGES.length - 1)];

  await prisma.contentPost.update({ where: { id }, data: { productionStage: next } });
  revalidatePath("/social/pipeline");
}

export async function deleteContentPiece(id: string) {
  const session = await requireAuth("client");
  if (!session.clientProfileId) redirect("/login");

  await prisma.contentPost.deleteMany({
    where: { id, clientProfileId: session.clientProfileId },
  });
  revalidatePath("/social/pipeline");
}

export async function saveContentIdea(formData: FormData) {
  const session = await requireAuth("client");
  await logActivity(session.clientProfileId, "Saved a content idea");
  if (!session.clientProfileId) redirect("/login");

  const idea = (formData.get("idea") as string)?.trim();
  if (!idea) return;

  await prisma.contentIdea.create({
    data: {
      clientProfileId: session.clientProfileId,
      idea,
      format: (formData.get("format") as string) || null,
    },
  });

  revalidatePath("/social/pipeline");
}

export async function deleteContentIdea(id: string) {
  const session = await requireAuth("client");
  if (!session.clientProfileId) redirect("/login");

  await prisma.contentIdea.deleteMany({
    where: { id, clientProfileId: session.clientProfileId },
  });
  revalidatePath("/social/pipeline");
}
