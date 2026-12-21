"use server";

import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";

export async function submitSocialCheckIn(formData: FormData) {
  const session = await requireAuth("client");
  if (!session.clientProfileId) redirect("/login");

  const answers = {
    wins:       (formData.get("wins")       as string) || "",
    challenges: (formData.get("challenges") as string) || "",
    energy:     (formData.get("energy")     as string) || "",
    posted:     (formData.get("posted")     as string) || "",
    focus:      (formData.get("focus")      as string) || "",
  };

  await prisma.questionnaireResponse.create({
    data: {
      clientProfileId: session.clientProfileId,
      type: "social_checkin",
      answersJson: JSON.stringify(answers),
    },
  });
}
