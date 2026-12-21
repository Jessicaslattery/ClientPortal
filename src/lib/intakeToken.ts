import crypto from "crypto";

const SECRET = process.env.SESSION_SECRET ?? "pivot-dev-secret-CHANGE-IN-PRODUCTION";

// Stateless token that proves the holder was given this client's intake link.
export function makeIntakeToken(clientId: string): string {
  return crypto.createHmac("sha256", SECRET).update(`intake:${clientId}`).digest("base64url").slice(0, 32);
}

export function verifyIntakeToken(clientId: string, token: string | undefined | null): boolean {
  if (!token) return false;
  const a = Buffer.from(makeIntakeToken(clientId));
  const b = Buffer.from(token);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
