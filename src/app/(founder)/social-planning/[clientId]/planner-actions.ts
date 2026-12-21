"use server";

import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

function revalidate(clientProfileId: string) {
  revalidatePath(`/social-planning/${clientProfileId}`, "page");
  revalidatePath(`/clients/${clientProfileId}/content-calendar`, "page");
  // Also revalidate the client-side content calendar so clients see changes immediately
  revalidatePath("/content-calendar", "page");
}

export async function plannerAddPostAction(
  clientProfileId: string,
  postDate: string,
  month: string
): Promise<{ id: string } | { error: string }> {
  await requireAuth("founder");
  const client = await prisma.clientProfile.findUnique({ where: { id: clientProfileId }, select: { id: true } });
  if (!client) return { error: "Client not found." };

  const post = await prisma.contentPost.create({
    data: {
      clientProfileId,
      month,
      postDate: new Date(postDate),
      contentType: "reel",
      funnel: "top",
      topic: "",
      hook: "",
      hookType: "visual",
      status: "todo",
      createdBy: "founder",
      clientApproved: false,
    },
    select: { id: true },
  });

  revalidate(clientProfileId);
  return { id: post.id };
}

export async function plannerUpdatePostAction(
  postId: string,
  clientProfileId: string,
  fields: {
    postDate?: string;
    contentType?: string;
    funnel?: string;
    topic?: string;
    hook?: string;
    inspirationLink?: string | null;
    pillarTag?: string | null;
    status?: string;
  }
): Promise<void> {
  await requireAuth("founder");
  await prisma.contentPost.updateMany({
    where: { id: postId, clientProfileId },
    data: {
      ...(fields.postDate !== undefined && {
        postDate: new Date(fields.postDate),
        month: fields.postDate.slice(0, 7),
      }),
      ...(fields.contentType !== undefined && { contentType: fields.contentType }),
      ...(fields.funnel !== undefined && { funnel: fields.funnel }),
      ...(fields.topic !== undefined && { topic: fields.topic }),
      ...(fields.hook !== undefined && { hook: fields.hook }),
      ...(fields.inspirationLink !== undefined && { inspirationLink: fields.inspirationLink || null }),
      ...(fields.pillarTag !== undefined && { pillarTag: fields.pillarTag || null }),
      ...(fields.status !== undefined && { status: fields.status }),
    },
  });
  revalidate(clientProfileId);
}

export async function plannerDeletePostAction(postId: string, clientProfileId: string): Promise<void> {
  await requireAuth("founder");
  await prisma.contentPost.deleteMany({ where: { id: postId, clientProfileId } });
  revalidate(clientProfileId);
}
