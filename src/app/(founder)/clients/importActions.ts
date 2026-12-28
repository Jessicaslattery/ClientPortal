"use server";

import { requireAuth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { importClients } from "@/lib/seeds/importClients";
import { importEmilyJanuary } from "@/lib/seeds/importEmilyJan";

export async function runMondayImportAction(): Promise<{ message: string }> {
  await requireAuth(["founder"]);
  try {
    const r = await importClients();
    const emily = await importEmilyJanuary();
    revalidatePath("/clients");
    const lines = [
      r.created.length ? `Added: ${r.created.join(", ")}.` : "No new clients to add.",
      r.skipped.length ? `Already in the portal: ${r.skipped.join(", ")}.` : "",
      emily,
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
