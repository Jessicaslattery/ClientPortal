"use server";

import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { sendMessage } from "@/app/(client)/messages/actions";

export async function dismissAnnouncementAction(announcementId: string) {
  const session = await requireAuth("client");
  if (!session.clientProfileId) return;
  await prisma.announcementDismissal.upsert({
    where: { announcementId_clientProfileId: { announcementId, clientProfileId: session.clientProfileId } },
    create: { announcementId, clientProfileId: session.clientProfileId },
    update: {},
  });
}

export async function replyToAnnouncementAction(announcementId: string, text: string) {
  const session = await requireAuth("client");
  if (!session.clientProfileId || !text.trim()) return;
  const a = await prisma.announcement.findUnique({ where: { id: announcementId }, select: { title: true } });
  await sendMessage(`Re: ${a?.title ?? "your announcement"}\n\n${text.trim()}`, session.clientProfileId);
}
