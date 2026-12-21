"use server";

import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function approveDraft(draftId: string) {
  await requireAuth("founder");

  const draft = await prisma.agentDraft.findUniqueOrThrow({ where: { id: draftId } });

  await prisma.agentDraft.update({
    where: { id: draftId },
    data: {
      status: "approved",
      approvedAt: new Date(),
    },
  });

  revalidatePath("/agent-workspace");
  revalidatePath("/dashboard");
  revalidatePath("/home");
  revalidatePath("/session-notes");
  if (draft.clientProfileId) {
    revalidatePath(`/clients/${draft.clientProfileId}`);
  }
}

export async function rejectDraft(draftId: string) {
  await requireAuth("founder");

  await prisma.agentDraft.update({
    where: { id: draftId },
    data: {
      status: "rejected",
      rejectedAt: new Date(),
    },
  });

  revalidatePath("/agent-workspace");
}
