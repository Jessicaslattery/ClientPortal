import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { SocialOnboardingForm } from "@/components/client/SocialOnboardingForm";
import { ConsultingOnboardingForm } from "@/components/client/ConsultingOnboardingForm";
import { ClientWelcomeSection } from "@/components/client/ClientWelcomeSection";

export default async function OnboardingPage() {
  const session = await requireAuth("client");
  if (!session.clientProfileId) redirect("/login");

  const profile = await prisma.clientProfile.findUnique({
    where: { id: session.clientProfileId },
    select: {
      founderName: true,
      businessName: true,
      onboardingComplete: true,
      welcomeVideoUrl: true,
      kickoffCallUrl: true,
      package: true,
    },
  });

  if (!profile) redirect("/login");

  const firstName = profile.founderName?.includes("&")
    ? profile.founderName.split(" ").slice(0, -1).join(" ")
    : profile.founderName?.split(" ")[0];

  const isSocial = profile.package === "social";
  const termsPath = isSocial ? "/terms/social" : "/terms/consulting";

  return (
    <div className="max-w-2xl mx-auto space-y-10 pb-20">
      <div>
        <h1 className="text-2xl md:text-4xl font-[300] text-[#1A1917] uppercase leading-tight">
          <span className="block md:inline">Welcome,</span>{" "}
          <span className="block md:inline">{firstName}</span>
        </h1>
        <p className="mt-2 text-sm text-[#7a7268]">
          {isSocial
            ? "Social Media Strategy · complete when you have about 25 minutes"
            : "Consulting Partnership · complete when you have about an hour"}
        </p>
      </div>

      <ClientWelcomeSection
        welcomeVideoUrl={profile.welcomeVideoUrl ?? null}
        kickoffCallUrl={profile.kickoffCallUrl ?? null}
        termsPath={termsPath}
      />

      {isSocial ? <SocialOnboardingForm /> : <ConsultingOnboardingForm />}
    </div>
  );
}
