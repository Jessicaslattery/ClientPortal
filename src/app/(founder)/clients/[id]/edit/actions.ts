"use server";

import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { packageTypeFor } from "@/lib/content";

export async function updateClientAction(clientProfileId: string, formData: FormData) {
  await requireAuth("founder");

  const founderName = (formData.get("founderName") as string)?.trim();
  const businessName = (formData.get("businessName") as string)?.trim();
  const email = (formData.get("email") as string)?.trim();
  const phone = (formData.get("phone") as string)?.trim();
  const website = (formData.get("website") as string)?.trim();
  const instagram = (formData.get("instagram") as string)?.trim() || null;
  const address = (formData.get("address") as string)?.trim() || null;
  const leadSource = (formData.get("leadSource") as string)?.trim() || null;
  const startDateStr = (formData.get("startDate") as string)?.trim();
  const endDateStr = (formData.get("endDate") as string)?.trim();
  const isActiveStr = formData.get("isActive") as string;
  const birthdayStr = formData.get("birthday") as string;
  const packageName = (formData.get("packageName") as string)?.trim();
  const monthlyInvestment = formData.get("monthlyInvestment") as string;
  const nextBillingDateStr = formData.get("nextBillingDate") as string;
  const billingNotes = (formData.get("billingNotes") as string)?.trim();
  const businessContext = (formData.get("businessContext") as string)?.trim();
  const personalityNotes = (formData.get("personalityNotes") as string)?.trim();
  const communicationStyle = (formData.get("communicationStyle") as string)?.trim();
  const nextSessionFocus = (formData.get("nextSessionFocus") as string)?.trim();
  const welcomeVideoUrl = (formData.get("welcomeVideoUrl") as string)?.trim() || null;
  const kickoffCallUrl = (formData.get("kickoffCallUrl") as string)?.trim() || null;

  if (!founderName || !businessName || !email) return;

  // Portal type: an explicit change wins; otherwise it only follows the package when the package itself changed,
  // so saving other details never flips an existing client between portals.
  const before = await prisma.clientProfile.findUnique({ where: { id: clientProfileId }, select: { tier: true } });
  const newTier = packageName || "GROWTH";
  const portalType = (formData.get("portalType") as string) === "sms" ? "sms" : "consulting";
  const portalBefore = formData.get("portalTypeBefore") as string | null;
  let packageUpdate: { package?: string } = {};
  if (portalBefore && portalType !== portalBefore) packageUpdate = { package: portalType };
  else if (before && before.tier !== newTier) packageUpdate = { package: await packageTypeFor(packageName) };

  await prisma.clientProfile.update({
    where: { id: clientProfileId },
    data: {
      ...packageUpdate,
      founderName,
      businessName,
      email,
      phone: phone || null,
      website: website || null,
      instagram,
      address,
      leadSource,
      startDate: startDateStr ? new Date(startDateStr) : undefined,
      endDate: endDateStr ? new Date(endDateStr) : null,
      isActive: isActiveStr === "false" ? false : true,
      birthday: birthdayStr ? new Date(birthdayStr) : null,
      tier: packageName || "GROWTH",
      monthlyInvestment: monthlyInvestment ? parseFloat(monthlyInvestment) * 4 : null,
      nextBillingDate: nextBillingDateStr ? new Date(nextBillingDateStr) : null,
      billingNotes: billingNotes || null,
      businessContext: businessContext || null,
      personalityNotes: personalityNotes || null,
      communicationStyle: communicationStyle || null,
      nextSessionFocus: nextSessionFocus || null,
      welcomeVideoUrl,
      kickoffCallUrl,
    },
  });

  revalidatePath(`/clients/${clientProfileId}`);
  redirect(`/clients/${clientProfileId}`);
}
