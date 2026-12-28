import { prisma } from "@/lib/db";
import { getOnboardingLinks, clientHasSocials } from "@/lib/content";
import { syncOnboardingSteps, isSocialPkg, stepNumber } from "@/lib/onboarding";
import { partsFor } from "@/lib/onboardingParts";
// Set to true to show "Connect your Instagram" on the client checklist again (needs the Meta app approved first).
export const SHOW_IG_STEP = false;

import type { StartStep } from "@/components/client/GettingStarted";

// Builds the client's "Getting started" checklist for either package.
export async function getStartSteps(clientProfileId: string): Promise<StartStep[]> {
  await syncOnboardingSteps(clientProfileId).catch(() => false);
  const [profile, stepRows, links, saved] = await Promise.all([
    prisma.clientProfile.findUnique({ where: { id: clientProfileId }, select: { package: true, welcomeVideoUrl: true } }),
    prisma.onboardingStep.findMany({ where: { clientProfileId } }),
    prisma.clientProfile.findUnique({ where: { id: clientProfileId }, select: { package: true } }).then((p) => getOnboardingLinks(p?.package)),
    prisma.questionnaireResponse.findMany({ where: { clientProfileId, type: { startsWith: "consulting_onboarding" } }, select: { type: true } }),
  ]);
  if (!profile) return [];
  const social = isSocialPkg(profile.package);
  const done = (n: number) => stepRows.some((r) => r.step === n && r.status === "complete");
  const video: StartStep = { step: 1, title: "Watch your welcome video", desc: "A quick hello from Jess.", done: done(1), cta: "Watch", href: profile.welcomeVideoUrl || links.welcomeVideoUrl || undefined, external: true, kind: "seen1" };
  const walk: StartStep = { step: 2, title: "App walkthrough", desc: "See how to use your portal.", done: done(2), cta: "Watch", href: links.walkthroughUrl || undefined, external: true, kind: "seen2" };
  const ig: StartStep = { step: stepNumber(profile.package, "ig"), title: "Connect your Instagram", desc: "So Jess can see your numbers.", done: done(stepNumber(profile.package, "ig")), cta: "Connect", href: social ? "/social/ig-connect" : "/ig-connect", kind: "link" };
  const call: StartStep = { step: stepNumber(profile.package, "call"), title: social ? "Book your first monthly call" : "Book your first call", desc: social ? "Social strategy calls are on Mondays. Whatever time you book for your first call becomes your slot every month from then on, as a recurring meeting." : "Consulting partnership calls are on Tuesdays. Whatever time you book for your first call becomes your slot every week from then on, as a recurring meeting.", done: done(stepNumber(profile.package, "call")), cta: "Open calendar", href: links.bookingUrl, external: true, kind: "booked" };

  if (social) {
    return [
      video, walk,
      { step: 3, title: "Social media questionnaire", desc: "Tell Jess about your business and your social presence. About 25 minutes, you can save and come back.", done: done(3), cta: "Start", href: "/social/onboarding", kind: "link" },
      { step: 4, title: "Social goal setting questionnaire", desc: "What you want social media to do for your business.", done: done(4), cta: "Start", href: "/social/questionnaire/social_goal_setting", kind: "link" },
      ...(SHOW_IG_STEP ? [ig] : []), call,
    ];
  }

  const legacy = saved.some((r) => r.type === "consulting_onboarding");
  const doneIds = new Set(saved.map((r) => r.type.replace("consulting_onboarding_", "")));
  const subs = partsFor(await clientHasSocials(clientProfileId)).map((p) => ({ id: p.id, title: p.title, mins: p.mins, done: legacy || doneIds.has(p.id), href: `/onboarding?part=${p.id}` }));
  return [
    video, walk,
    { step: 3, title: "Onboarding questionnaire", desc: "Short sections, do one at a time. Save and come back whenever.", done: done(3), cta: "Open", href: "/onboarding", kind: "link", subs },
    ...(SHOW_IG_STEP ? [ig] : []), call,
  ];
}
