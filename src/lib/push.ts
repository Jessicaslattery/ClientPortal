import http2 from "http2";
import crypto from "crypto";
import { prisma } from "@/lib/db";

// Sends iPhone push notifications through Apple's APNs. Needs these environment variables:
// APNS_KEY_ID, APNS_TEAM_ID, APNS_PRIVATE_KEY (contents of the .p8 file). Optional:
// APNS_BUNDLE_ID (default au.com.pivotco.portal), APNS_SANDBOX=1 for development builds.
// Does nothing, quietly, if they are not set. Never throws.

let cached: { jwt: string; at: number } | null = null;

function providerToken(): string | null {
  const keyId = process.env.APNS_KEY_ID;
  const teamId = process.env.APNS_TEAM_ID;
  const key = process.env.APNS_PRIVATE_KEY?.replace(/\\n/g, "\n");
  if (!keyId || !teamId || !key) return null;
  if (cached && Date.now() - cached.at < 40 * 60 * 1000) return cached.jwt;
  const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const head = b64({ alg: "ES256", kid: keyId });
  const body = b64({ iss: teamId, iat: Math.floor(Date.now() / 1000) });
  const sig = crypto.sign("sha256", Buffer.from(`${head}.${body}`), { key, dsaEncoding: "ieee-p1363" }).toString("base64url");
  cached = { jwt: `${head}.${body}.${sig}`, at: Date.now() };
  return cached.jwt;
}

export async function sendPushToUsers(userIds: string[], title: string, body: string, path = "/") {
  try {
    const jwt = providerToken();
    if (!jwt || userIds.length === 0) return;
    const devices = await prisma.deviceToken.findMany({ where: { userId: { in: userIds } } });
    if (devices.length === 0) return;
    const host = process.env.APNS_SANDBOX === "1" ? "https://api.sandbox.push.apple.com" : "https://api.push.apple.com";
    const topic = process.env.APNS_BUNDLE_ID ?? "au.com.pivotco.portal";
    const client = http2.connect(host);
    client.on("error", () => {});
    const payload = JSON.stringify({ aps: { alert: { title, body: body.slice(0, 180) }, sound: "default", badge: 1 }, path });
    await Promise.all(
      devices.map(
        (d) =>
          new Promise<void>((resolve) => {
            const req = client.request({
              ":method": "POST",
              ":path": `/3/device/${d.token}`,
              authorization: `bearer ${jwt}`,
              "apns-topic": topic,
              "apns-push-type": "alert",
              "content-type": "application/json",
            });
            let status = 0;
            let data = "";
            req.on("response", (h) => { status = Number(h[":status"]); });
            req.on("data", (c) => { data += c; });
            req.on("end", async () => {
              if (status === 410 || (status === 400 && data.includes("BadDeviceToken"))) {
                await prisma.deviceToken.deleteMany({ where: { token: d.token } }).catch(() => {});
              } else if (status !== 200) {
                console.error("APNs push failed:", status, data);
              }
              resolve();
            });
            req.on("error", () => resolve());
            req.setTimeout(8000, () => { req.close(); resolve(); });
            req.end(payload);
          })
      )
    );
    client.close();
  } catch (e) {
    console.error("Push failed:", e);
  }
}
