import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getRealSession } from "@/lib/auth";

// The iPhone app posts its push token here after sign-in.
export async function POST(req: Request) {
  const session = await getRealSession();
  if (!session) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const { token } = (await req.json().catch(() => ({}))) as { token?: string };
  if (!token || typeof token !== "string" || token.length > 512) return NextResponse.json({ error: "Bad token" }, { status: 400 });
  // A token belongs to whoever signed in on that phone most recently
  await prisma.deviceToken.upsert({
    where: { token },
    create: { token, userId: session.id },
    update: { userId: session.id },
  });
  return NextResponse.json({ ok: true });
}
