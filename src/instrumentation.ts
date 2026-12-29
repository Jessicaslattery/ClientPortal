// Runs once when the server starts. Adds any database columns/tables the latest code needs,
// safely and without touching existing data, so a skipped build-time schema update can
// never take pages down.
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || !process.env.DATABASE_URL) return;
  // Never hold the server back while this runs: pages must load straight away. It runs in the background,
  // and only when the database layout changed since the last time it ran.
  await syncSchemaOnce();
}

const SYNC_VERSION = "v3";

async function syncSchemaOnce() {
  try {
    const crypto = await import("crypto");
    const { prisma } = await import("@/lib/db");
    const { SCHEMA_SYNC_STATEMENTS } = await import("@/lib/schemaSync.generated");
    const hash = crypto.createHash("sha256").update(SYNC_VERSION + SCHEMA_SYNC_STATEMENTS.join("\n")).digest("hex").slice(0, 16);
    try {
      const done = await prisma.appContent.findUnique({ where: { key: "schema-sync-version" } });
      if (done?.value === hash) return;
    } catch { /* table may not exist yet: run the sync */ }
    // Only one server runs the repair at a time; the others skip it and carry on serving pages.
    try {
      const running = await prisma.appContent.findUnique({ where: { key: "schema-sync-running" } });
      if (running && Date.now() - running.updatedAt.getTime() < 5 * 60_000) return;
      await prisma.appContent.upsert({ where: { key: "schema-sync-running" }, create: { key: "schema-sync-running", value: "1" }, update: { value: "1" } });
    } catch { /* carry on */ }
    await syncSchema();
    try {
      await prisma.appContent.upsert({ where: { key: "schema-sync-version" }, create: { key: "schema-sync-version", value: hash }, update: { value: hash } });
    } catch { /* will simply run again next start */ }
  } catch (err) {
    console.error("Schema sync could not start:", err);
  }
}

async function syncSchema() {
  try {
    const { prisma } = await import("@/lib/db");
    // Each statement runs on its own, so one failure never stops the others.
    // Each change waits at most 2 seconds for a table lock, so this can never hold up pages that are in use.
    const run = async (sql: string) => {
      try {
        await prisma.$transaction(async (tx) => {
          await tx.$executeRawUnsafe("SET LOCAL lock_timeout = '2s'");
          await tx.$executeRawUnsafe(sql);
        });
      } catch (e) { console.error("Schema statement failed:", sql.slice(0, 80), e); }
    };
    await run(`ALTER TABLE "Call" ADD COLUMN IF NOT EXISTS "meetUrl" TEXT`);
    for (const n of [1, 2, 3, 4]) {
      await run(
        `ALTER TABLE "SocialPlanTracker" ADD COLUMN IF NOT EXISTS "weeklyCall${n}Status" TEXT NOT NULL DEFAULT 'not_started'`
      );
    }
    await run(`ALTER TABLE "BusinessContextIntake" ADD COLUMN IF NOT EXISTS "extraAnswers" JSONB NOT NULL DEFAULT '[]'`);
    await run(
      `CREATE TABLE IF NOT EXISTS "AppContent" ("key" TEXT NOT NULL, "value" TEXT NOT NULL, "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "AppContent_pkey" PRIMARY KEY ("key"))`
    );
    await run(
      `CREATE TABLE IF NOT EXISTS "Notification" ("id" TEXT NOT NULL, "kind" TEXT NOT NULL, "title" TEXT NOT NULL, "body" TEXT, "link" TEXT, "clientProfileId" TEXT, "readAt" TIMESTAMP(3), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "Notification_pkey" PRIMARY KEY ("id"))`
    );
    await run(`CREATE INDEX IF NOT EXISTS "Notification_readAt_createdAt_idx" ON "Notification"("readAt", "createdAt")`);
    await run(
      `CREATE TABLE IF NOT EXISTS "DeviceToken" ("id" TEXT NOT NULL, "userId" TEXT NOT NULL, "token" TEXT NOT NULL, "platform" TEXT NOT NULL DEFAULT 'ios', "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "DeviceToken_pkey" PRIMARY KEY ("id"))`
    );
    await run(`CREATE UNIQUE INDEX IF NOT EXISTS "DeviceToken_token_key" ON "DeviceToken"("token")`);
    await run(`CREATE INDEX IF NOT EXISTS "DeviceToken_userId_idx" ON "DeviceToken"("userId")`);
    await run(`ALTER TABLE "ClientProfile" ADD COLUMN IF NOT EXISTS "callWeekday" INTEGER`);
    await run(`ALTER TABLE "ClientProfile" ADD COLUMN IF NOT EXISTS "callTime" TEXT`);
    await run(`ALTER TABLE "ClientProfile" ADD COLUMN IF NOT EXISTS "callCadence" TEXT`);
    await run(`ALTER TABLE "ClientProfile" ADD COLUMN IF NOT EXISTS "callMeetUrl" TEXT`);
    await run(`ALTER TABLE "ClientProfile" ADD COLUMN IF NOT EXISTS "callBookingUrl" TEXT`);
    await run(
      `CREATE TABLE IF NOT EXISTS "ActivityLog" ("id" TEXT NOT NULL, "clientProfileId" TEXT NOT NULL, "kind" TEXT NOT NULL DEFAULT 'action', "summary" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "ActivityLog_pkey" PRIMARY KEY ("id"))`
    );
    await run(`CREATE INDEX IF NOT EXISTS "ActivityLog_clientProfileId_createdAt_idx" ON "ActivityLog"("clientProfileId", "createdAt")`);
    await run(
      `CREATE TABLE IF NOT EXISTS "ClientNote" ("id" TEXT NOT NULL, "clientProfileId" TEXT NOT NULL, "checkInId" TEXT, "body" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "ClientNote_pkey" PRIMARY KEY ("id"))`
    );
    await run(`CREATE INDEX IF NOT EXISTS "ClientNote_clientProfileId_createdAt_idx" ON "ClientNote"("clientProfileId", "createdAt")`);
    await run(`ALTER TABLE "Message" ADD COLUMN IF NOT EXISTS "editedAt" TIMESTAMP(3)`);
    // One-time: put Jess's setup to-dos on her My Tasks list (marker stops them coming back if she deletes them)
    // Everything else in the schema: add any table, column or index the live database is missing.
    const { SCHEMA_SYNC_STATEMENTS } = await import("@/lib/schemaSync.generated");
    for (const sql of SCHEMA_SYNC_STATEMENTS) {
      try { await run(sql); } catch { /* already fine or needs a manual change */ }
    }

    const seeded = await prisma.appContent.findUnique({ where: { key: "seed:setup-todos-1" } });
    if (!seeded) {
      const todos: [string, string][] = [
        ["Create a Facebook account (needed for the Meta developer account)", "Use your normal details. Meta developer accounts are logged into with a Facebook login."],
        ["Create the Meta developer account and app (Instagram login)", "developers.facebook.com, Create app, Business type, add Instagram, API setup with Instagram login. Add the redirect link and privacy link."],
        ["Add META_APP_ID, META_APP_SECRET and CRON_SECRET in Vercel", "Settings, Environment Variables. Redeploy afterwards."],
        ["Test Instagram: add yourself as a tester and connect", "Check numbers appear in the Analytics page the next morning."],
        ["Record screencast and submit Meta App Review", "Answers and screencast steps are ready from Claude. Once approved, ask Claude to turn the Instagram checklist step back on."],
        ["Create Consulting Partnership welcome video", "Upload to YouTube as Unlisted, paste the link in Settings."],
        ["Create Consulting Partnership app walkthrough video", "Cover Business Health, Goals, Roadmap, Session Notes and the Social items."],
        ["Create Social Strategy welcome video", "Upload to YouTube as Unlisted, paste the link in Settings."],
        ["Create Social Strategy app walkthrough video", "Cover Social Plan, Story Outlines, Analytics, Account Audit and Brand Profile."],
      ];
      for (const [title, description] of todos) {
        await prisma.task.create({ data: { title, description, assignedTo: "founder", owner: "Jess", category: "Operations", priority: "medium", source: "setup-todo" } });
      }
      await prisma.appContent.create({ data: { key: "seed:setup-todos-1", value: "done" } });
    }
    await run(
      `CREATE TABLE IF NOT EXISTS "AnnouncementDismissal" ("id" TEXT NOT NULL, "announcementId" TEXT NOT NULL, "clientProfileId" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "AnnouncementDismissal_pkey" PRIMARY KEY ("id"))`
    );
    await run(`CREATE UNIQUE INDEX IF NOT EXISTS "AnnouncementDismissal_announcementId_clientProfileId_key" ON "AnnouncementDismissal"("announcementId", "clientProfileId")`);
    await run(`ALTER TABLE "CheckIn" ADD COLUMN IF NOT EXISTS "reviewedAt" TIMESTAMP(3)`);
    for (const [c, t] of [["unit", "TEXT"], ["startValue", "DOUBLE PRECISION"], ["currentValue", "DOUBLE PRECISION"], ["targetValue", "DOUBLE PRECISION"]]) {
      await run(`ALTER TABLE "Goal" ADD COLUMN IF NOT EXISTS "${c}" ${t}`);
    }
    await run(
      `CREATE TABLE IF NOT EXISTS "YearRoadmap" ("id" TEXT NOT NULL, "clientProfileId" TEXT NOT NULL, "year" INTEGER NOT NULL, "published" BOOLEAN NOT NULL DEFAULT false, "quartersJson" TEXT NOT NULL DEFAULT '[]', "updatedAt" TIMESTAMP(3) NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "YearRoadmap_pkey" PRIMARY KEY ("id"))`
    );
    await run(`CREATE UNIQUE INDEX IF NOT EXISTS "YearRoadmap_clientProfileId_key" ON "YearRoadmap"("clientProfileId")`);
    await run(`ALTER TABLE "ClientRoadmap" ADD COLUMN IF NOT EXISTS "monthsJson" TEXT NOT NULL DEFAULT '[]'`);
  } catch (err) {
    console.error("Schema self-check failed:", err);
  }
}
