import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { SocialOnboardingForm } from "@/components/client/SocialOnboardingForm";

export default async function SocialOnboardingPage() {
  const session = await requireAuth("client");
  if (!session.clientProfileId) redirect("/login");

  const profile = await prisma.clientProfile.findUnique({
    where: { id: session.clientProfileId },
    select: { founderName: true, onboardingComplete: true },
  });

  if (!profile) redirect("/login");

  const name = profile.founderName ?? session.name ?? "";

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-4xl font-[200] text-[#1A1917]">
          Welcome{name ? `, ${name}` : ""}
        </h1>
        <p className="mt-1.5 text-sm text-[#7a7268]">
          Social Media Strategy · complete when you have about 25 minutes
        </p>
      </div>
      <SocialOnboardingForm />
    </div>
  );
}
