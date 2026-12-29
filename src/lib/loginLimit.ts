import { prisma } from "@/lib/db";

// Stops password guessing: 8 wrong tries for the same email locks sign in for 15 minutes.
const MAX = 8;
const WINDOW = 15 * 60 * 1000;
const key = (email: string) => `loginfail:${email.trim().toLowerCase()}`;

type Rec = { n: number; first: number };

async function read(email: string): Promise<Rec | null> {
  try {
    const row = await prisma.appContent.findUnique({ where: { key: key(email) } });
    if (!row) return null;
    const rec = JSON.parse(row.value) as Rec;
    return Date.now() - rec.first > WINDOW ? null : rec;
  } catch { return null; }
}

export async function isLockedOut(email: string): Promise<boolean> {
  const rec = await read(email);
  return !!rec && rec.n >= MAX;
}

export async function recordFailure(email: string): Promise<void> {
  try {
    const rec = (await read(email)) ?? { n: 0, first: Date.now() };
    const value = JSON.stringify({ n: rec.n + 1, first: rec.first });
    await prisma.appContent.upsert({ where: { key: key(email) }, create: { key: key(email), value }, update: { value } });
  } catch { /* never block a real login because tracking failed */ }
}

export async function clearFailures(email: string): Promise<void> {
  try { await prisma.appContent.deleteMany({ where: { key: key(email) } }); } catch { /* ignore */ }
}
