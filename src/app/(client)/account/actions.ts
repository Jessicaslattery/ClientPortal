"use server";

import { getRealSession, logout } from "@/lib/auth";
import { prisma } from "@/lib/db";

type State = { error: string };

// Lets a client delete their own account and everything in it (required by the App Store).
export async function deleteMyAccountAction(_prev: State, formData: FormData): Promise<State> {
  // The real signed-in user only, never a founder previewing a client.
  const session = await getRealSession();
  if (!session || session.role !== "client") return { error: "You need to be signed in as a client to do this." };
  if (String(formData.get("confirm") ?? "").trim().toUpperCase() !== "DELETE") {
    return { error: "Type DELETE to confirm." };
  }
  try {
    await prisma.message.deleteMany({ where: { senderId: session.id } });
    await prisma.user.delete({ where: { id: session.id } });
  } catch {
    return { error: "Something went wrong deleting your account. Please email jess@pivotco.com.au and we will do it for you." };
  }
  await logout();
  return { error: "" };
}
