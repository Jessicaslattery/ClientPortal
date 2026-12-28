import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { SocialOnboardingForm } from "@/components/client/SocialOnboardingForm";
import { ConsultingOnboardingForm } from "@/components/client/ConsultingOnboardingForm";
import Link from "next/link";
import { isSocialPkg } from "@/lib/onboarding";
import { partsFor, partType } from "@/lib/onboardingParts";
import { clientHasSocials } from "@/lib/content";
import { ClientWelcomeSection } from "@/components/client/ClientWelcomeSection";

export default async function OnboardingPage({ searchParams }: { searchParams: Promise<{ part?: string }> }) {
  const { part } = await searchParams;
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

  const isSocial = isSocialPkg(profile.package);
  const termsPath = isSocial ? "/terms/social" : "/terms/consulting";

  // Consulting clients: a short checklist of sections, each done on its own
  if (!isSocial) {
    const ONBOARDING_PARTS = partsFor(await clientHasSocials(session.clientProfileId));
    const saved = await prisma.questionnaireResponse.findMany({
      where: { clientProfileId: session.clientProfileId, type: { startsWith: "consulting_onboarding" } },
    });
    const legacy = saved.some((r) => r.type === "consulting_onboarding");
    const doneIds = new Set(saved.map((r) => r.type.replace("consulting_onboarding_", "")));
    const isDone = (id: string) => legacy || doneIds.has(id);
    const current = ONBOARDING_PARTS.find((p) => p.id === part);

    if (current) {
      const answers: Record<string, string> = {};
      const row = saved.find((r) => r.type === partType(current.id));
      if (row) {
        try { Object.assign(answers, JSON.parse(row.answersJson)); } catch {}
      }
      const idx = ONBOARDING_PARTS.findIndex((p) => p.id === current.id);
      const isLast = ONBOARDING_PARTS.every((p) => p.id === current.id || isDone(p.id));
      return (
        <div className="w-full space-y-8 pb-20">
          <div>
            <Link href="/onboarding" className="text-xs text-[#b0a89e] hover:text-[#7a7268]">← All sections</Link>
            <p className="mt-4 text-[10px] tracking-[0.15em] uppercase text-[#b0a89e]">Section {idx + 1} of {ONBOARDING_PARTS.length} · about {current.mins} minutes</p>
            <h1 className="mt-1 text-3xl font-[300] text-[#1A1917]">{current.title}</h1>
            <p className="mt-2 text-sm text-[#7a7268]">{current.blurb} You can save this section and come back to the rest later.</p>
          </div>
          <ConsultingOnboardingForm part={current.id} answers={answers} isLast={isLast} />
        </div>
      );
    }

    const doneCount = ONBOARDING_PARTS.filter((p) => isDone(p.id)).length;
    return (
      <div className="w-full space-y-8 pb-20">
        <div>
          <h1 className="text-2xl md:text-4xl font-[300] text-[#1A1917] uppercase leading-tight">Welcome, {firstName}</h1>
          <p className="mt-2 text-sm text-[#7a7268]">
            Your onboarding questionnaire is split into short sections. Do one at a time, in any order, and tick them off as you go. {doneCount} of {ONBOARDING_PARTS.length} done.
          </p>
        </div>
        <div className="space-y-2">
          {ONBOARDING_PARTS.map((p, i) => {
            const d = isDone(p.id);
            return (
              <Link key={p.id} href={`/onboarding?part=${p.id}`} className="flex items-center gap-3 rounded-2xl border border-[#EDEBE6] p-4 hover:border-[#1A1917] transition-colors">
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] shrink-0 ${d ? "bg-[#2D6A4F] text-white" : "bg-[#EDEBE6] text-[#b0a89e]"}`}>{d ? "✓" : i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-[#1A1917]">{p.title}</p>
                  <p className="text-xs text-[#7B746B] mt-0.5">{p.blurb}</p>
                </div>
                <span className="text-[10px] text-[#b0a89e] shrink-0">{p.mins} min · {d ? "Edit" : "Start"}</span>
              </Link>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-10 pb-20">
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

      <SocialOnboardingForm />
    </div>
  );
}
