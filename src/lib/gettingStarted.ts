import { prisma } from "@/lib/db";
import { getOnboardingLinks } from "@/lib/content";
import { syncOnboardingSteps } from "@/lib/onboarding";
import type { StartStep } from "@/components/client/GettingStarted";

// Builds the client's "Getting started" checklist for either package.
export async function getStartSteps(clientProfileId: string): Promise<StartStep[]> {
  await syncOnboardingSteps(clientProfileId).catch(() => false);
  const [profile, stepRows, links] = await Promise.all([
    prisma.clientProfile.findUnique({ where: { id: clientProfileId }, select: { package: true, welcomeVideoUrl: true } }),
    prisma.onboardingStep.findMany({ where: { clientProfileId } }),
    getOnboardingLinks(),
  ]);
  if (!profile) return [];
  const social = profile.package === "sms" || profile.package === "social";
  const done = (n: number) => stepRows.some((r) => r.step === n && r.status === "complete");
  return [
    { step: 1, title: "Watch your welcome video", desc: "A quick hello from Jess.", done: done(1), cta: "Watch", href: profile.welcomeVideoUrl || links.welcomeVideoUrl || undefined, external: true, kind: "seen1" },
    { step: 2, title: "App walkthrough", desc: "See how to use your portal.", done: done(2), cta: "Watch", href: links.walkthroughUrl || undefined, external: true, kind: "seen2" },
    social
      ? { step: 3, title: "Social media questionnaire", desc: "Tell Jess about your business and your social presence. About 25 minutes, you can save and come back.", done: done(3), cta: "Start", href: "/social/onboarding", kind: "link" }
      : { step: 3, title: "Onboarding questionnaire", desc: "Tell Jess about your business. Takes about an hour, you can save and come back.", done: done(3), cta: "Start", href: "/onboarding", kind: "link" },
    social
      ? { step: 4, title: "Social goal setting questionnaire", desc: "What you want social media to do for your business.", done: done(4), cta: "Start", href: "/social/questionnaire/social_goal_setting", kind: "link" }
      : { step: 4, title: "Goal setting questionnaire", desc: "Define the goals we will work towards together.", done: done(4), cta: "Start", href: "/questionnaires/goal_setting", kind: "link" },
    { step: 5, title: "Connect your Instagram", desc: "So Jess can see your numbers.", done: done(5), cta: "Connect", href: social ? "/social/ig-connect" : "/ig-connect", kind: "link" },
    { step: 6, title: social ? "Book your first monthly call" : "Book your first call", desc: "Pick a time that suits you.", done: done(6), cta: "Open calendar", href: links.bookingUrl, external: true, kind: "booked" },
  ];
}
