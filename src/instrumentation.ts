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
    await prisma.$executeRawUnsafe(
      `CREATE TABLE IF NOT EXISTS "Notification" ("id" TEXT NOT NULL, "kind" TEXT NOT NULL, "title" TEXT NOT NULL, "body" TEXT, "link" TEXT, "clientProfileId" TEXT, "readAt" TIMESTAMP(3), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "Notification_pkey" PRIMARY KEY ("id"))`
    );
    await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS "Notification_readAt_createdAt_idx" ON "Notification"("readAt", "createdAt")`);
    await prisma.$executeRawUnsafe(
      `CREATE TABLE IF NOT EXISTS "DeviceToken" ("id" TEXT NOT NULL, "userId" TEXT NOT NULL, "token" TEXT NOT NULL, "platform" TEXT NOT NULL DEFAULT 'ios', "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "DeviceToken_pkey" PRIMARY KEY ("id"))`
    );
    await prisma.$executeRawUnsafe(`CREATE UNIQUE INDEX IF NOT EXISTS "DeviceToken_token_key" ON "DeviceToken"("token")`);
    await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS "DeviceToken_userId_idx" ON "DeviceToken"("userId")`);
  } catch (err) {
    console.error("Schema self-check failed:", err);
  }
}
