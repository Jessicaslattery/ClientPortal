"use server";

import { requireAuth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { importClients } from "@/lib/seeds/importClients";
import { importEmilyJanuary } from "@/lib/seeds/importEmilyJan";
import { importMondayStories } from "@/lib/seeds/importMondayStories";
import { importEmSession } from "@/lib/seeds/importEmSession";

export async function runMondayImportAction(): Promise<{ message: string }> {
  await requireAuth(["founder"]);
  try {
    const r = await importClients();
    const emily = await importEmilyJanuary();
    const stories = await importMondayStories();
    const emSession = await importEmSession();
    revalidatePath("/clients");
    const lines = [
      r.created.length ? `Added: ${r.created.join(", ")}.` : "No new clients to add.",
      r.skipped.length ? `Already in the portal: ${r.skipped.join(", ")}.` : "",
      emily,
      stories,
      emSession,
    ];
    return { message: lines.filter(Boolean).join(" ") };
  } catch (e) {
    return { message: `Import failed: ${e instanceof Error ? e.message : String(e)}` };
  }
}

// Re-runs the safe "add anything missing" database repair and then tries the queries the social pages use,
// reporting exactly what fails so it can be fixed.
export async function checkDatabaseAction(): Promise<{ message: string }> {
  await requireAuth(["founder"]);
  const { prisma } = await import("@/lib/db");
  const { SCHEMA_SYNC_STATEMENTS } = await import("@/lib/schemaSync.generated");
  const problems: string[] = [];
  let failedStatements = 0;
  for (const sql of SCHEMA_SYNC_STATEMENTS) {
    try { await prisma.$executeRawUnsafe(sql); } catch (e) {
      failedStatements++;
      if (problems.length < 3) problems.push(`Repair step failed: ${(e instanceof Error ? e.message : String(e)).slice(0, 160)}`);
    }
  }
  const tests: [string, () => Promise<unknown>][] = [
    ["content posts", () => prisma.contentPost.findMany({ take: 1 })],
    ["social plans", () => prisma.socialPlan.findMany({ take: 1 })],
    ["clients", () => prisma.clientProfile.findMany({ take: 1 })],
  ];
  for (const [name, fn] of tests) {
    try { await fn(); } catch (e) {
      problems.push(`Reading ${name} failed: ${(e instanceof Error ? e.message : String(e)).slice(0, 300)}`);
    }
  }
  if (problems.length === 0) return { message: "Database check passed: nothing missing, and content posts, social plans and clients all read fine." };
  return { message: `Found problems (${failedStatements} repair steps failed). ${problems.join(" | ")}` };
}

// Makes (or resets) a demo client login for Apple's App Store reviewers. Fake data only.
export async function createReviewAccountAction(): Promise<{ message: string }> {
  await requireAuth(["founder"]);
  try {
    const { prisma } = await import("@/lib/db");
    const bcrypt = (await import("bcryptjs")).default;
    const crypto = await import("crypto");
    const { stepCountFor } = await import("@/lib/onboarding");
    const email = "appreview@example.com";
    const password = `Review-${crypto.randomBytes(6).toString("hex")}`;
    const hash = await bcrypt.hash(password, 12);
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      await prisma.user.update({ where: { id: existing.id }, data: { password: hash } });
    } else {
      const user = await prisma.user.create({
        data: {
          email, name: "App Review", password: hash, role: "client",
          clientProfile: {
            create: {
              founderName: "App Review", businessName: "Demo Fitness Co", email, tier: "Consulting + Socials", package: "consulting",
              startDate: new Date(), isActive: true, currentMonth: 1, currentWeek: 1, hiddenTabs: [],
            },
          },
        },
        include: { clientProfile: true },
      });
      const id = user.clientProfile!.id;
      await prisma.businessContextIntake.create({ data: { clientProfileId: id } });
      await prisma.onboardingStep.createMany({ data: Array.from({ length: stepCountFor("consulting") }, (_, i) => ({ clientProfileId: id, step: i + 1, status: "pending" })) });
      await prisma.goal.create({ data: { clientProfileId: id, title: "Grow to 20 clients", description: "Demo goal", progressPercent: 40 } });
      await prisma.task.createMany({ data: [
        { clientProfileId: id, title: "Review your weekly plan", category: "General", priority: "medium", assignedTo: "client" },
        { clientProfileId: id, title: "Book your next call", category: "General", priority: "medium", assignedTo: "client" },
      ] });
    }
    return { message: `Review login ready. Email: ${email}  Password: ${password}  (shown once, copy it now into the App Store review notes).` };
  } catch (e) {
    return { message: `Could not create the review account: ${e instanceof Error ? e.message : String(e)}` };
  }
}
