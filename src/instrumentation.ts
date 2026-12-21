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
    await prisma.$executeRawUnsafe(`ALTER TABLE "ClientProfile" ADD COLUMN IF NOT EXISTS "callWeekday" INTEGER`);
    await prisma.$executeRawUnsafe(`ALTER TABLE "ClientProfile" ADD COLUMN IF NOT EXISTS "callTime" TEXT`);
    await prisma.$executeRawUnsafe(`ALTER TABLE "ClientProfile" ADD COLUMN IF NOT EXISTS "callCadence" TEXT`);
    await prisma.$executeRawUnsafe(`ALTER TABLE "ClientProfile" ADD COLUMN IF NOT EXISTS "callMeetUrl" TEXT`);
    await prisma.$executeRawUnsafe(`ALTER TABLE "ClientProfile" ADD COLUMN IF NOT EXISTS "callBookingUrl" TEXT`);
    await prisma.$executeRawUnsafe(
      `CREATE TABLE IF NOT EXISTS "ActivityLog" ("id" TEXT NOT NULL, "clientProfileId" TEXT NOT NULL, "kind" TEXT NOT NULL DEFAULT 'action', "summary" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "ActivityLog_pkey" PRIMARY KEY ("id"))`
    );
    await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS "ActivityLog_clientProfileId_createdAt_idx" ON "ActivityLog"("clientProfileId", "createdAt")`);
    await prisma.$executeRawUnsafe(
      `CREATE TABLE IF NOT EXISTS "ClientNote" ("id" TEXT NOT NULL, "clientProfileId" TEXT NOT NULL, "checkInId" TEXT, "body" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "ClientNote_pkey" PRIMARY KEY ("id"))`
    );
    await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS "ClientNote_clientProfileId_createdAt_idx" ON "ClientNote"("clientProfileId", "createdAt")`);
  } catch (err) {
    console.error("Schema self-check failed:", err);
  }
}
