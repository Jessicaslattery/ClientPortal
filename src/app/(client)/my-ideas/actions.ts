"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { notifyFounder } from "@/lib/onboarding";
import { withTable } from "@/lib/ensureTable";

type State = { error?: string; ok?: boolean };

export async function addIdeaAction(_prev: State, formData: FormData): Promise<State> {
  const session = await requireAuth("client");
  if (!session.clientProfileId) return { error: "Please sign in again." };
  const kind = formData.get("kind") === "story" ? "story" : "post";
  const text = String(formData.get("text") ?? "").trim().slice(0, 2000);
  const inspo = String(formData.get("inspo") ?? "").trim().slice(0, 500) || null;
  if (!text) return { error: "Type your idea first." };
  const clientProfileId = session.clientProfileId;
  await withTable("ClientContentIdea", () => prisma.clientContentIdea.create({ data: { clientProfileId, kind, text, inspo } }));
  await notifyFounder({
    kind: "content-idea",
    title: `New ${kind} idea`,
    body: (inspo ? `${text.slice(0, 120)} (with inspo)` : text.slice(0, 140)),
    link: "/content-ideas",
    clientProfileId: session.clientProfileId,
  });
  revalidatePath("/my-ideas");
  revalidatePath("/social/ideas");
  return { ok: true };
}

export async function deleteMyIdeaAction(id: string) {
  const session = await requireAuth("client");
  if (!session.clientProfileId) return;
  await prisma.clientContentIdea.deleteMany({ where: { id, clientProfileId: session.clientProfileId } });
  revalidatePath("/my-ideas");
  revalidatePath("/social/ideas");
}
