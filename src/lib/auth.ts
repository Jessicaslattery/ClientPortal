"use server";

import { cookies } from "next/headers";
import { cache } from "react";
import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import crypto from "crypto";
import { logActivity } from "@/lib/activity";
import { SESSION_SECRET } from "@/lib/secret";
import { isLockedOut, recordFailure, clearFailures } from "@/lib/loginLimit";

const SESSION_COOKIE = "pivot_session";
const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 days
const SECRET = SESSION_SECRET;

export type SessionUser = {
  id: string;
  email: string;
  name: string | null;
  role: "founder" | "client" | "staff";
  clientProfileId?: string;
  package?: "sms" | "consulting";
};

function hmac(data: string): string {
  return crypto.createHmac("sha256", SECRET).update(data).digest("base64url");
}

async function signSession(payload: SessionUser): Promise<string> {
  const encoded = Buffer.from(
    JSON.stringify({ ...payload, exp: Date.now() + SESSION_DURATION })
  ).toString("base64url");
  return `${encoded}.${hmac(encoded)}`;
}

async function verifySession(token: string): Promise<SessionUser | null> {
  try {
    const dot = token.lastIndexOf(".");
    if (dot === -1) return null;
    const encoded = token.slice(0, dot);
    const sig = token.slice(dot + 1);
    const want = Buffer.from(hmac(encoded));
    const got = Buffer.from(sig);
    if (want.length !== got.length || !crypto.timingSafeEqual(want, got)) return null; // tampered
    const data = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
    if (data.exp < Date.now()) return null;
    return data as SessionUser;
  } catch {
    return null;
  }
}

export async function login(email: string, password: string): Promise<{ error?: string; role?: string; package?: "sms" | "consulting" }> {
  email = email.trim();
  if (await isLockedOut(email)) return { error: "Too many tries. Please wait 15 minutes and try again, or reset your password." };
  const user = (await prisma.user.findUnique({ where: { email } })) ?? (await prisma.user.findFirst({ where: { email: { equals: email, mode: "insensitive" } } }));
  if (!user) { await recordFailure(email); return { error: "Invalid email or password." }; }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) { await recordFailure(email); return { error: "Invalid email or password." }; }
  await clearFailures(email);

  let clientProfileId: string | undefined;
  let pkg: "sms" | "consulting" | undefined;
  if (user.role === "client") {
    const profile = await prisma.clientProfile.findUnique({ where: { userId: user.id } });
    if (!profile?.isActive) return { error: "Your access has been disabled. Please contact your coach." };
    clientProfileId = profile.id;
    pkg = ((profile.package ?? "consulting") as "sms" | "consulting");
  }

  const sessionUser: SessionUser = {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role as "founder" | "client",
    clientProfileId,
    package: pkg,
  };

  const token = await signSession(sessionUser);
  const cookieStore = await cookies();
  cookieStore.delete("pivot_preview");
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production" && (process.env.APP_URL ?? "").startsWith("https://"),
    sameSite: "lax",
    maxAge: SESSION_DURATION / 1000,
    path: "/",
  });

  if (user.role === "client") await logActivity(clientProfileId, "Signed in", 180);
  return { role: user.role, package: pkg };
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  cookieStore.delete("pivot_preview");
  redirect("/login");
}

// The signed-in user ignoring any founder "view as client" preview. Used for device registration.
export async function getRealSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySession(token);
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const real = await getRealSession();
  // The "View portal" preview only applies while the real signed-in user is the founder or staff.
  const previewToken = cookieStore.get("pivot_preview")?.value;
  if (previewToken && real && real.role !== "client") {
    const session = await verifySession(previewToken);
    if (session) return session;
  }
  return real;
}

const isClientActive = cache(async (id: string) => {
  const profile = await prisma.clientProfile.findUnique({ where: { id }, select: { isActive: true } });
  return !!profile?.isActive;
});

export async function requireAuth(
  role?: "founder" | "client" | "staff" | Array<"founder" | "client" | "staff">
): Promise<SessionUser> {
  let session = await getSession();
  if (!session) redirect("/login");
  if (role) {
    const allowed = Array.isArray(role) ? role : [role];
    if (!allowed.includes(session.role)) {
      // While previewing a client, founder pages must still work with the real founder login.
      const real = await getRealSession();
      if (real && allowed.includes(real.role)) session = real;
      else redirect("/login");
    }
  }
  // For client sessions, re-check isActive on every request so lock-out takes effect immediately
  if (session.role === "client" && session.clientProfileId) {
    // Cached for the length of one page load, so the layout and the page do not both ask the database
    if (!(await isClientActive(session.clientProfileId))) redirect("/login");
  }
  return session;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}
