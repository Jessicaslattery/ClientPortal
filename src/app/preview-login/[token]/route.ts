import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { SessionUser } from "@/lib/auth";
import crypto from "crypto";

// Use a separate cookie so the founder's own session is not overwritten
const SESSION_COOKIE = "pivot_preview";
const SECRET = process.env.SESSION_SECRET ?? "pivot-dev-secret-CHANGE-IN-PRODUCTION";

function hmac(data: string): string {
  return crypto.createHmac("sha256", SECRET).update(data).digest("base64url");
}

async function signSession(payload: SessionUser): Promise<string> {
  const exp = Date.now() + 8 * 60 * 60 * 1000; // 8 hour preview
  const encoded = Buffer.from(JSON.stringify({ ...payload, exp })).toString("base64url");
  return `${encoded}.${hmac(encoded)}`;
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  const proto = req.headers.get("x-forwarded-proto") ?? req.nextUrl.protocol.replace(":", "");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? req.nextUrl.host;
  const origin = `${proto}://${host}`;

  const record = await prisma.verificationToken.findUnique({ where: { token } });
  if (!record || record.expires < new Date() || !record.identifier.startsWith("preview:")) {
    return NextResponse.redirect(`${origin}/login`);
  }

  const [, userId] = record.identifier.split(":");
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { clientProfile: true },
  });

  if (!user || user.role !== "client" || !user.clientProfile) {
    return NextResponse.redirect(`${origin}/login`);
  }

  await prisma.verificationToken.delete({ where: { token } });

  const pkg = (user.clientProfile.package ?? "consulting") as "sms" | "consulting";
  const sessionUser: SessionUser = {
    id: user.id,
    email: user.email,
    name: user.name,
    role: "client",
    clientProfileId: user.clientProfile.id,
    package: pkg,
  };

  const sessionToken = await signSession(sessionUser);
  const isSecure = process.env.NODE_ENV === "production";

  const destination = pkg === "sms" ? "/social/home" : "/home";
  const response = NextResponse.redirect(`${origin}${destination}`);
  response.cookies.set(SESSION_COOKIE, sessionToken, {
    httpOnly: true,
    secure: isSecure,
    sameSite: "lax",
    maxAge: 8 * 60 * 60,
    path: "/",
  });

  return response;
}
