import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import { disconnectInstagramSmsAction } from "./actions";

export default async function SmsIgConnectPage() {
  const session = await requireAuth("client");
  if (!session.clientProfileId) redirect("/login");

  const smsProfile = await prisma.smsClientProfile.findUnique({
    where: { clientProfileId: session.clientProfileId },
    select: {
      instagramConnection: {
        select: { igUsername: true, connected: true, expiresAt: true, lastSyncAt: true },
      },
    },
  });

  const connection = smsProfile?.instagramConnection ?? null;
  const appId = process.env.META_APP_ID;
  const redirectUri = `${process.env.APP_URL}/api/instagram/callback`;
  const oauthUrl = appId
    ? `https://www.instagram.com/oauth/authorize?client_id=${appId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=instagram_business_basic,instagram_business_manage_insights&response_type=code`
    : null;

  return (
    <div className="space-y-8 max-w-lg">
      <div>
        <p className="text-[9px] tracking-[0.22em] uppercase text-[#b0a89e]">Instagram</p>
        <h1 className="mt-1 text-3xl font-[200] text-[#1A1917] tracking-tight">Connect Instagram</h1>
        <p className="mt-2 text-sm text-[#7a7268]">Link your account to unlock analytics and post performance tracking.</p>
      </div>

      {connection?.connected ? (
        <div className="rounded-2xl border border-[#EDEBE6] bg-white p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#E5F2EC] flex items-center justify-center shrink-0">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2D6A4F" strokeWidth="1.5">
                <path d="M5 12l5 5L20 7" />
              </svg>
            </div>
            <div>
              <p className="text-sm text-[#1A1917] font-medium">@{connection.igUsername}</p>
              <p className="text-xs text-[#7a7268]">Connected
                {connection.lastSyncAt && (
                  <span className="text-[#b0a89e]"> · Last synced {new Date(connection.lastSyncAt).toLocaleDateString("en-AU", { day: "numeric", month: "short" })}</span>
                )}
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <Link href="/social/ig-analytics"
              className="px-5 py-2.5 rounded-2xl bg-[#1A1917] text-[#FAFAF8] text-xs tracking-[0.12em] uppercase hover:bg-[#2C2520] transition-colors">
              View Analytics
            </Link>
            <form action={disconnectInstagramSmsAction}>
              <button type="submit"
                className="px-5 py-2.5 rounded-2xl border border-[#EDEBE6] text-[#7a7268] text-xs tracking-[0.12em] uppercase hover:border-[#9B2335] hover:text-[#9B2335] transition-colors">
                Disconnect
              </button>
            </form>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#EDEBE6] bg-white p-6 space-y-6">
          <div className="space-y-3">
            <p className="text-[10px] tracking-[0.15em] uppercase text-[#b0a89e]">What you&apos;ll unlock</p>
            {[
              "Follower growth over time",
              "Reach, impressions, and profile visits",
              "Post performance (likes, comments, saves, shares)",
              "Best-performing content by format",
            ].map((item) => (
              <div key={item} className="flex items-start gap-2.5">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="#2D6A4F" strokeWidth="1.3" className="mt-0.5 shrink-0">
                  <path d="M2.5 7l3 3 6-6" />
                </svg>
                <p className="text-sm text-[#1A1917]">{item}</p>
              </div>
            ))}
          </div>
          {oauthUrl ? (
            <a href={oauthUrl}
              className="block w-full text-center px-6 py-3 rounded-2xl bg-[#1A1917] text-[#FAFAF8] text-xs tracking-[0.12em] uppercase hover:bg-[#2C2520] transition-colors">
              Connect with Instagram
            </a>
          ) : (
            <div className="rounded-xl bg-[#F5F3EF] p-4 text-center">
              <p className="text-xs text-[#7a7268]">Instagram connection is being set up — check back soon.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
