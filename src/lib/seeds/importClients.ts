import { prisma } from "@/lib/db";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { stepCountFor } from "@/lib/onboarding";
import { DEFAULT_PACKAGES, type PackageDef } from "@/lib/packages";
import { CONSULTING_FEATURE_KEYS } from "@/lib/features";

// One-time import of clients from the monday.com Client Dashboard. No emails are sent:
// each client is created as not yet invited, and Jess presses "Send invite" when ready.
type Seed = { name: string; business: string; email: string; pkg: string; start: string; weekly: number };

const CLIENTS: Seed[] = [
  { name: "Britt Niven", business: "Cielo House", email: "britt@cielohouse.com.au", pkg: "Consulting Partnership", start: "2025-12-03", weekly: 140 },
  { name: "Jeremy Leslie", business: "Excel Training and Nutrition", email: "exceltrainingnutrition@gmail.com", pkg: "Consulting + Socials", start: "2025-12-04", weekly: 98 },
  { name: "Laura Perks", business: "Off duty Fitness", email: "lm.perks@gmail.com", pkg: "Consulting + Socials", start: "2025-12-02", weekly: 87 },
  { name: "Cara Jones", business: "Coached by Caz", email: "carafriel13@gmail.com", pkg: "Consulting + Socials", start: "2025-12-03", weekly: 240 },
  { name: "Lillie Hawkes", business: "Lillie Hawkes Fitness", email: "enquiries@lilliehawkesfitness.com", pkg: "Consulting + Socials", start: "2026-07-13", weekly: 210 },
  { name: "Hanga Csenge", business: "Girl Got Results", email: "girlgotresults@gmail.com", pkg: "Consulting + Socials", start: "2026-07-20", weekly: 294 },
];

// Safe to run again: a client whose email already exists is skipped.
export async function importClients(): Promise<{ created: string[]; skipped: string[] }> {
  const created: string[] = [];
  const skipped: string[] = [];

  // Make sure the three standard packages exist (adds any that are missing, never changes existing ones).
  const row = await prisma.appContent.findUnique({ where: { key: "packages" } });
  let list: PackageDef[] = [];
  try { list = row ? (JSON.parse(row.value) as PackageDef[]) : []; } catch { list = []; }
  if (Array.isArray(list) && list.length > 0) {
    const missing = DEFAULT_PACKAGES.filter((d) => !list.some((p) => p.name === d.name));
    if (missing.length > 0) {
      await prisma.appContent.update({ where: { key: "packages" }, data: { value: JSON.stringify([...list, ...missing]) } });
      list = [...list, ...missing];
    }
  } else {
    list = DEFAULT_PACKAGES;
  }

  for (const c of CLIENTS) {
    const exists = await prisma.user.findUnique({ where: { email: c.email } });
    if (exists) { skipped.push(c.name); continue; }
    const def = list.find((p) => p.name === c.pkg);
    const type = def?.type ?? "consulting";
    const hiddenTabs = type === "sms" ? CONSULTING_FEATURE_KEYS : def?.socials ? [] : ["social-strategy"];
    const startDate = new Date(`${c.start}T00:00:00Z`);
    const weeks = Math.floor(Math.max(0, Date.now() - startDate.getTime()) / (7 * 24 * 60 * 60 * 1000));
    const user = await prisma.user.create({
      data: {
        email: c.email,
        name: c.name,
        password: await bcrypt.hash(crypto.randomBytes(32).toString("hex"), 12),
        role: "client",
        clientProfile: {
          create: {
            founderName: c.name,
            businessName: c.business,
            email: c.email,
            tier: c.pkg,
            package: type,
            startDate,
            isActive: true,
            currentMonth: Math.floor(weeks / 4) + 1,
            currentWeek: (weeks % 4) + 1,
            monthlyInvestment: c.weekly * 4,
            leadSource: "Previous Client",
            hiddenTabs,
          },
        },
      },
      include: { clientProfile: true },
    });
    const id = user.clientProfile!.id;
    await prisma.businessContextIntake.create({ data: { clientProfileId: id } });
    await prisma.onboardingStep.createMany({
      data: Array.from({ length: stepCountFor(type) }, (_, i) => ({ clientProfileId: id, step: i + 1, status: "pending" })),
    });
    created.push(c.name);
  }
  return { created, skipped };
}
