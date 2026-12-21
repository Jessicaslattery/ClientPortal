import { notifyIgConnected } from "@/lib/onboarding";
import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { syncConnection } from "@/lib/instagramSync";

export async function GET(req: NextRequest) {
  const session = await getSession();
  const appUrl = process.env.APP_URL ?? "";

  if (!session?.clientProfileId) {
    return NextResponse.redirect(`${appUrl}/login`);
  }

  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const error = searchParams.get("error");

  if (error || !code) {
    const dest = session.package === "sms" ? "/social/ig-connect" : "/ig-connect";
    return NextResponse.redirect(`${appUrl}${dest}?error=cancelled`);
  }

  const appId = process.env.META_APP_ID;
  const appSecret = process.env.META_APP_SECRET;
  const redirectUri = `${appUrl}/api/instagram/callback`;

  if (!appId || !appSecret) {
    const dest = session.package === "sms" ? "/social/ig-connect" : "/ig-connect";
    return NextResponse.redirect(`${appUrl}${dest}?error=config`);
  }

  try {
    // Exchange code for short-lived token
    const tokenRes = await fetch("https://api.instagram.com/oauth/access_token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: appId,
        client_secret: appSecret,
        grant_type: "authorization_code",
        redirect_uri: redirectUri,
        code,
      }),
    });

    if (!tokenRes.ok) {
      const dest = session.package === "sms" ? "/social/ig-connect" : "/ig-connect";
      return NextResponse.redirect(`${appUrl}${dest}?error=token`);
    }

    const tokenData = (await tokenRes.json()) as { access_token: string; user_id: string };

    // Exchange for long-lived token (60 days)
    const llRes = await fetch(
      `https://graph.instagram.com/access_token?grant_type=ig_exchange_token&client_secret=${appSecret}&access_token=${tokenData.access_token}`
    );
    const llData = (await llRes.json()) as { access_token: string; expires_in: number };

    // Get basic user info
    const userRes = await fetch(
      `https://graph.instagram.com/me?fields=user_id,username&access_token=${llData.access_token}`
    );
    const raw = (await userRes.json()) as { id?: string; user_id?: string; username: string };
    const userData = { id: raw.user_id ?? raw.id ?? tokenData.user_id, username: raw.username };

    const expiresAt = new Date(Date.now() + llData.expires_in * 1000);

    // Upsert SmsClientProfile (consulting clients may not have one yet)
    const smsProfile = await prisma.smsClientProfile.upsert({
      where: { clientProfileId: session.clientProfileId },
      create: { clientProfileId: session.clientProfileId, igHandle: userData.username },
      update: { igHandle: userData.username },
    });

    await prisma.instagramConnection.upsert({
      where: { smsClientId: smsProfile.id },
      create: {
        smsClientId: smsProfile.id,
        igUserId: userData.id,
        igUsername: userData.username,
        accessToken: llData.access_token,
        expiresAt,
        connected: true,
      },
      update: {
        igUserId: userData.id,
        igUsername: userData.username,
        accessToken: llData.access_token,
        expiresAt,
        connected: true,
      },
    });

    await notifyIgConnected(smsProfile.clientProfileId, userData.username).catch(() => {});

    // Pull the first batch of data straight away so the client sees numbers immediately
    const conn = await prisma.instagramConnection.findUnique({ where: { smsClientId: smsProfile.id }, select: { id: true } });
    if (conn) {
      try { await syncConnection(conn.id); } catch (e) { console.error("Initial IG sync failed:", e); }
    }

    const dest = session.package === "sms" ? "/social/ig-analytics" : "/ig-analytics";
    return NextResponse.redirect(`${appUrl}${dest}?connected=1`);
  } catch (err) {
    console.error("Instagram callback error:", err);
    const dest = session.package === "sms" ? "/social/ig-connect" : "/ig-connect";
    return NextResponse.redirect(`${appUrl}${dest}?error=server`);
  }
}
