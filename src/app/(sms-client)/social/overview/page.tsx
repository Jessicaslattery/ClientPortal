import { DailyQuoteServer } from "@/components/client/DailyQuoteServer";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import { nextRecurringCall } from "@/lib/recurringCall";
import { getClientAnnouncements } from "@/lib/announcements";
import { AnnouncementCards } from "@/components/client/AnnouncementCards";
import { getOnboardingLinks } from "@/lib/content";
import { getStartSteps } from "@/lib/gettingStarted";
import { GettingStarted } from "@/components/client/GettingStarted";

export default async function SmsOverviewPage() {
  const session = await requireAuth("client");
  if (!session.clientProfileId) redirect("/login");

  const startSteps = await getStartSteps(session.clientProfileId);
  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const monthLabel = now.toLocaleDateString("en-AU", { month: "long", year: "numeric" });

  const smsProfile = await prisma.smsClientProfile.findUnique({
    where: { clientProfileId: session.clientProfileId },
    include: {
      monthPlans: {
        where: { month },
        include: {
          postOutlines:  { select: { id: true, status: true } },
          storyOutlines: { select: { id: true, doneByClient: true } },
          monthlyReport: true,
        },
      },
    },
  });

  const callProfile = await prisma.clientProfile.findUnique({
    where: { id: session.clientProfileId },
    select: { callWeekday: true, callTime: true, callCadence: true, callMeetUrl: true, callBookingUrl: true },
  });
  const annProfile = await prisma.clientProfile.findUnique({ where: { id: session.clientProfileId }, select: { package: true, currentMonth: true } });
  const announcements = await getClientAnnouncements(session.clientProfileId, annProfile?.package ?? "sms", annProfile?.currentMonth ?? null);
  const nextCallAt = callProfile ? nextRecurringCall(callProfile) : null;
  const bookingUrl = callProfile?.callBookingUrl || (await getOnboardingLinks()).bookingUrl;

  const plan = smsProfile?.monthPlans[0] ?? null;
  const report = plan?.monthlyReport ?? null;
  const posts = plan?.postOutlines ?? [];
  const stories = plan?.storyOutlines ?? [];

  const postedCount = posts.filter((p) => p.status === "posted").length;
  const totalPosts = posts.length;
  const doneStories = stories.filter((s) => s.doneByClient).length;
  const totalStories = stories.length;

  return (
    <div className="space-y-10">
      <DailyQuoteServer />
      <div>
        <p className="text-[9px] tracking-[0.22em] uppercase text-[#b0a89e]">{monthLabel}</p>
        <h1 className="mt-1 text-3xl font-[200] text-[#1A1917] tracking-tight">Monthly Overview</h1>
      </div>

      <AnnouncementCards items={announcements} />

      <GettingStarted steps={startSteps} />

      {/* Monthly call */}
      <div className="border border-[#C8B89A]/40 bg-[#FDFCF9] rounded-xl px-6 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[9px] tracking-[0.22em] uppercase text-[#8C735A] mb-0.5">Monthly Call</p>
          {nextCallAt ? (
            <p className="text-sm text-[#1A1917] font-[300]">
              {nextCallAt.toLocaleDateString("en-AU", { timeZone: "Australia/Brisbane", weekday: "long", day: "numeric", month: "long" })} at{" "}
              {nextCallAt.toLocaleTimeString("en-AU", { timeZone: "Australia/Brisbane", hour: "numeric", minute: "2-digit" })}
              <span className="text-xs text-[#7a7268]"> Brisbane time</span>
            </p>
          ) : (
            <p className="text-sm text-[#1A1917] font-[300]">Book your call with your strategist</p>
          )}
        </div>
        <div className="flex items-center gap-3">
          {callProfile?.callMeetUrl && nextCallAt && (
            <a href={callProfile.callMeetUrl} target="_blank" rel="noopener noreferrer" className="text-xs px-3 py-1.5 rounded-lg bg-[#1A1917] text-white">Join call</a>
          )}
          <a href={bookingUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-[#8C735A] hover:text-[#1A1917]">
            {nextCallAt ? "Need a different time? →" : "Book your call →"}
          </a>
        </div>
      </div>

      {/* Quick links with real counts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          href="/social/posts"
          className="border border-[#EDEBE6] rounded-xl p-5 hover:border-[#1A1917] transition-colors group"
        >
          <p className="text-sm text-[#1A1917] font-[400] group-hover:underline">Post Schedule</p>
          <p className="text-xs text-[#b0a89e] mt-1 leading-relaxed">
            {totalPosts > 0
              ? `${totalPosts} posts planned for ${monthLabel}${postedCount > 0 ? `, ${postedCount} posted` : ""}`
              : "No posts planned yet"}
          </p>
        </Link>
        <Link
          href="/social/stories"
          className="border border-[#EDEBE6] rounded-xl p-5 hover:border-[#1A1917] transition-colors group"
        >
          <p className="text-sm text-[#1A1917] font-[400] group-hover:underline">Story Schedule</p>
          <p className="text-xs text-[#b0a89e] mt-1 leading-relaxed">
            {totalStories > 0
              ? `${totalStories} story days planned${doneStories > 0 ? `, ${doneStories} done` : ""}`
              : "No story schedule yet"}
          </p>
        </Link>
        <Link
          href="/social/ig-analytics"
          className="border border-[#EDEBE6] rounded-xl p-5 hover:border-[#1A1917] transition-colors group"
        >
          <p className="text-sm text-[#1A1917] font-[400] group-hover:underline">Analytics</p>
          <p className="text-xs text-[#b0a89e] mt-1 leading-relaxed">Reach, followers, top posts and engagement</p>
        </Link>
      </div>

      {/* Strategist notes from monthly report */}
      {report && report.published ? (
        <div className="border border-[#EDEBE6] rounded-xl p-6 space-y-4">
          <p className="text-[9px] tracking-[0.22em] uppercase text-[#b0a89e]">Strategist Notes, {monthLabel}</p>
          {report.headlineNote && (
            <p className="text-sm text-[#1A1917] font-[300] leading-relaxed">{report.headlineNote}</p>
          )}
          {(report.worked || report.didntWork || report.nextMonth) && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2 border-t border-[#EDEBE6]">
              {report.worked && (
                <div>
                  <p className="text-[9px] tracking-[0.18em] uppercase text-[#2D6A4F] mb-1.5">What&apos;s working</p>
                  <p className="text-xs text-[#1A1917] leading-relaxed">{report.worked}</p>
                </div>
              )}
              {report.didntWork && (
                <div>
                  <p className="text-[9px] tracking-[0.18em] uppercase text-[#9B2335] mb-1.5">Focus area</p>
                  <p className="text-xs text-[#1A1917] leading-relaxed">{report.didntWork}</p>
                </div>
              )}
              {report.nextMonth && (
                <div>
                  <p className="text-[9px] tracking-[0.18em] uppercase text-[#8C735A] mb-1.5">Next month</p>
                  <p className="text-xs text-[#1A1917] leading-relaxed">{report.nextMonth}</p>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="border border-dashed border-[#EDEBE6] rounded-xl p-6 text-center">
          <p className="text-[9px] tracking-[0.22em] uppercase text-[#b0a89e] mb-2">Strategist Notes</p>
          <p className="text-sm text-[#b0a89e]">Your strategist notes for {monthLabel} will appear here once published.</p>
        </div>
      )}
    </div>
  );
}
