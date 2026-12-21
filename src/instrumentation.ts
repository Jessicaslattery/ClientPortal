// Runs once when the server starts. Adds any database columns/tables the latest code needs,
// safely and without touching existing data, so a skipped build-time schema update can
// never take pages down.
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || !process.env.DATABASE_URL) return;
  try {
    const { prisma } = await import("@/lib/db");
    await prisma.$executeRawUnsafe(`ALTER TABLE "Call" ADD COLUMN IF NOT EXISTS "meetUrl" TEXT`);
    for (const n of [1, 2, 3, 4]) {
      await prisma.$executeRawUnsafe(
        `ALTER TABLE "SocialPlanTracker" ADD COLUMN IF NOT EXISTS "weeklyCall${n}Status" TEXT NOT NULL DEFAULT 'not_started'`
      );
    }
    await prisma.$executeRawUnsafe(`ALTER TABLE "BusinessContextIntake" ADD COLUMN IF NOT EXISTS "extraAnswers" JSONB NOT NULL DEFAULT '[]'`);
    await prisma.$executeRawUnsafe(
      `CREATE TABLE IF NOT EXISTS "AppContent" ("key" TEXT NOT NULL, "value" TEXT NOT NULL, "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "AppContent_pkey" PRIMARY KEY ("key"))`
    );
  } catch (err) {
    console.error("Schema self-check failed:", err);
  }
}
