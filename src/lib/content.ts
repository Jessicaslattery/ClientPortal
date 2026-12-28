import { prisma } from "@/lib/db";
import { DEFAULT_PACKAGES, type PackageDef } from "@/lib/packages";

export const INVITE_DEFAULTS = {
  "email:invite:subject": "Welcome to Pivot Co. - let's get you set up",
  "email:invite:body": `Welcome to Pivot Co. I'm genuinely glad to have you on board.

Your private dashboard is ready. This is where everything for our work together will live. Roadmap, goals, content plans, session notes, and a direct line to me.`,
  "email:invite:after":
    `Once you're in, the dashboard will walk you through everything. There's one short questionnaire to complete before our first session. It takes about 15-20 minutes and means our first call gets straight into the work, rather than starting from scratch.

If anything doesn't make sense or you get stuck, just message me through the portal.`,
  "email:invite:signoff": "Looking forward to getting started.",
} as const;

export const DEFAULT_STEPS = [
  "Welcome video",
  "App walkthrough",
  "Onboarding questionnaire",
  "Instagram connected",
  "First call booked",
];

export const SOCIAL_DEFAULT_STEPS = [
  "Welcome video",
  "App walkthrough",
  "Social media questionnaire",
  "Social goal setting questionnaire",
  "Instagram connected",
  "First monthly call booked",
];

// Wording of the 8 onboarding steps. Order and count are fixed because automations use the step numbers.
export async function getStepLabels(pkg?: string | null): Promise<string[]> {
  const key = pkg === "social" || pkg === "sms" ? "onboarding:steps:social" : "onboarding:steps:consulting";
  const base = key.endsWith("social") ? SOCIAL_DEFAULT_STEPS : DEFAULT_STEPS;
  try {
    const row = await prisma.appContent.findUnique({ where: { key } });
    if (row) {
      const lines = row.value.split("\n").map((l) => l.trim());
      return base.map((d, i) => lines[i] || d);
    }
  } catch {}
  return base;
}

export type ContentKey = keyof typeof INVITE_DEFAULTS | "legal:privacy" | "legal:terms-consulting" | "legal:terms-social" | "onboarding:steps:consulting" | "onboarding:steps:social" | "onboarding:welcomeVideoUrl" | "onboarding:walkthroughUrl" | "onboarding:welcomeVideoUrl:consulting" | "onboarding:welcomeVideoUrl:social" | "onboarding:walkthroughUrl:consulting" | "onboarding:walkthroughUrl:social" | "onboarding:bookingUrl";

export async function getContent(keys: ContentKey[]): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  for (const k of keys) {
    if (k in INVITE_DEFAULTS) out[k] = INVITE_DEFAULTS[k as keyof typeof INVITE_DEFAULTS];
  }
  try {
    const rows = await prisma.appContent.findMany({ where: { key: { in: keys } } });
    for (const r of rows) if (r.value.trim()) out[r.key] = r.value;
  } catch {
    // table not created yet: fall back to defaults
  }
  return out;
}

export function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export async function getLabelOverrides(): Promise<Record<string, string>> {
  try {
    const row = await prisma.appContent.findUnique({ where: { key: "labels" } });
    return row ? (JSON.parse(row.value) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export async function getPackages(): Promise<PackageDef[]> {
  try {
    const row = await prisma.appContent.findUnique({ where: { key: "packages" } });
    if (row) {
      const list = JSON.parse(row.value) as PackageDef[];
      if (Array.isArray(list) && list.length > 0) return list;
    }
  } catch {}
  return DEFAULT_PACKAGES;
}

// A full-portal client has socials when their package includes them and the Social Strategy section is on.
export async function clientHasSocials(clientProfileId: string): Promise<boolean> {
  const c = await prisma.clientProfile.findUnique({ where: { id: clientProfileId }, select: { tier: true, hiddenTabs: true } });
  if (!c) return false;
  if (c.hiddenTabs.includes("social-strategy")) return false;
  const list = await getPackages();
  return list.find((p) => p.name === c.tier)?.socials === true;
}

export async function packageTypeFor(name: string | null | undefined) {
  const list = await getPackages();
  return list.find((p) => p.name === name)?.type ?? "consulting";
}

export type IntakeExtraQuestion = { id: string; label: string; long: boolean };

export async function getIntakeExtraQuestions(): Promise<IntakeExtraQuestion[]> {
  try {
    const row = await prisma.appContent.findUnique({ where: { key: "intake:extra" } });
    if (row) {
      const list = JSON.parse(row.value) as IntakeExtraQuestion[];
      if (Array.isArray(list)) return list.filter((q) => q && q.label);
    }
  } catch {}
  return [];
}


export const DEFAULT_BOOKING_URL = "https://calendar.app.google/dJtAeocXfshGJdNp6";

// Links used by the client's "Getting started" checklist (set in Settings)
export async function getOnboardingLinks(pkg?: string | null): Promise<{ welcomeVideoUrl: string; walkthroughUrl: string; bookingUrl: string }> {
  const out = { welcomeVideoUrl: "", walkthroughUrl: "", bookingUrl: DEFAULT_BOOKING_URL };
  const kind = pkg === "sms" || pkg === "social" ? "social" : "consulting";
  try {
    const rows = await prisma.appContent.findMany({
      where: {
        key: {
          in: [
            "onboarding:welcomeVideoUrl",
            "onboarding:walkthroughUrl",
            "onboarding:bookingUrl",
            `onboarding:welcomeVideoUrl:${kind}`,
            `onboarding:walkthroughUrl:${kind}`,
          ],
        },
      },
    });
    const m: Record<string, string> = {};
    for (const r of rows) if (r.value.trim()) m[r.key] = r.value.trim();
    // package-specific link wins, the old shared link is the fallback
    out.welcomeVideoUrl = m[`onboarding:welcomeVideoUrl:${kind}`] || m["onboarding:welcomeVideoUrl"] || "";
    out.walkthroughUrl = m[`onboarding:walkthroughUrl:${kind}`] || m["onboarding:walkthroughUrl"] || "";
    if (m["onboarding:bookingUrl"]) out.bookingUrl = m["onboarding:bookingUrl"];
  } catch {}
  return out;
}
