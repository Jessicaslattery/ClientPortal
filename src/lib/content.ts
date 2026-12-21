import { prisma } from "@/lib/db";

export const INVITE_DEFAULTS = {
  "email:invite:subject": "Welcome to Pivot Co. - let's get you set up",
  "email:invite:body": `Welcome to Pivot Co. I'm genuinely glad to have you on board.

Your private dashboard is ready. This is where everything for our work together will live. Roadmap, goals, content plans, session notes, and a direct line to me.`,
  "email:invite:after":
    `Once you're in, the dashboard will walk you through everything. There's one short questionnaire to complete before our first session. It takes about 15-20 minutes and means our first call gets straight into the work, rather than starting from scratch.

If anything doesn't make sense or you get stuck, just message me through the portal.`,
  "email:invite:signoff": "Looking forward to getting started.",
} as const;

export type ContentKey = keyof typeof INVITE_DEFAULTS | "legal:privacy" | "legal:terms-consulting" | "legal:terms-social";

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
