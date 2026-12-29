import { prisma } from "@/lib/db";
import { SCHEMA_SYNC_STATEMENTS } from "@/lib/schemaSync.generated";

// Runs the safe "create it if missing" statements for one table, then the caller can retry.
export async function ensureTable(model: string): Promise<void> {
  for (const sql of SCHEMA_SYNC_STATEMENTS) {
    if (!sql.includes(`"${model}"`)) continue;
    try { await prisma.$executeRawUnsafe(sql); } catch (e) { console.error("ensureTable failed:", model, e); }
  }
}

// Runs a query; if it fails because the table is missing on the live database, creates it and tries once more.
export async function withTable<T>(model: string, run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch {
    await ensureTable(model);
    return run();
  }
}
