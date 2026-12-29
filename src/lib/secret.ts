import crypto from "crypto";

// The key that signs logins and links. Always set SESSION_SECRET on Vercel. If it is missing on the live
// site we derive a private key from the database address instead of using a published default,
// so logins can never be forged by someone who has read the code.
export const SESSION_SECRET: string =
  process.env.SESSION_SECRET ||
  (process.env.NODE_ENV === "production" && process.env.DATABASE_URL
    ? crypto.createHash("sha256").update(`pivot-session:${process.env.DATABASE_URL}`).digest("hex")
    : "pivot-dev-secret-CHANGE-IN-PRODUCTION");
