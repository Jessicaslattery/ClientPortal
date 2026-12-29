import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Prisma } from "@/generated/prisma";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Columns that must never leave the database, even in a backup file.
const SKIP: Record<string, string[]> = {
  User: ["password"],
  InstagramConnection: ["accessToken"],
  DeviceToken: ["token"],
};

// Founder only. Downloads every table as one JSON file so there is always a copy outside Supabase.
export async function GET() {
  await requireAuth("founder");
  const out: Record<string, unknown[]> = {};
  const errors: string[] = [];
  const db = prisma as unknown as Record<string, { findMany: () => Promise<Record<string, unknown>[]> }>;
  for (const m of Prisma.dmmf.datamodel.models) {
    const delegate = db[m.name.charAt(0).toLowerCase() + m.name.slice(1)];
    if (!delegate) continue;
    try {
      const rows = await delegate.findMany();
      const skip = SKIP[m.name] ?? [];
      out[m.name] = skip.length ? rows.map((r) => Object.fromEntries(Object.entries(r).filter(([k]) => !skip.includes(k)))) : rows;
    } catch (e) {
      errors.push(`${m.name}: ${e instanceof Error ? e.message.slice(0, 120) : "failed"}`);
    }
  }
  const body = JSON.stringify({ exportedAt: new Date().toISOString(), errors, tables: out }, (_k, v) => (typeof v === "bigint" ? v.toString() : v));
  const day = new Date().toISOString().slice(0, 10);
  return new Response(body, {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="pivot-backup-${day}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
