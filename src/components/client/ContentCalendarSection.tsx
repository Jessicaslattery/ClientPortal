import { prisma } from "@/lib/db";
import { IgFeedPreview } from "@/components/IgFeedPreview";
import { ContentCalendar } from "@/components/client/ContentCalendar";
import { ContentAnalyticsHistory } from "@/components/client/ContentAnalyticsHistory";

export async function ContentCalendarSection({ clientProfileId }: { clientProfileId: string }) {

  const now = new Date();

  // Fetch 3 months: current + next 2 so client can add posts in advance
  const months: string[] = [];
  for (let i = 0; i < 3; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  }

  const [posts, allTimePosts, analyticsWeeks] = await Promise.all([
    prisma.contentPost.findMany({
      where: { clientProfileId: clientProfileId, month: { in: months }, contentType: { not: "story" } },
      orderBy: { postDate: "asc" },
    }),
    prisma.contentPost.findMany({
      where: { clientProfileId: clientProfileId, contentType: { not: "story" } },
      select: { funnel: true, contentType: true, status: true, views: true, likes: true, comments: true, shares: true, saves: true, reach: true },
    }),
    prisma.contentAnalytics.findMany({
      where: { clientProfileId: clientProfileId },
      orderBy: { weekOf: "asc" },
    }),
  ]);

  return (
    <div className="space-y-10">
      <div>
        <h2 id="content-calendar" className="text-2xl font-[200] text-[#1A1917]">
          Content Calendar
        </h2>
        <p className="mt-1.5 text-sm text-[#7a7268]">
          Your reels, carousels and posts for the feed. Stories are on the Story Outlines page.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_290px] gap-6 items-start">
      <ContentCalendar
        allPosts={posts.map((p) => ({
          id: p.id,
          postDate: p.postDate.toISOString(),
          month: p.month,
          contentType: p.contentType,
          funnel: p.funnel,
          topic: p.topic,
          hook: p.hook,
          hookType: p.hookType,
          desiredOutcome: p.desiredOutcome,
          inspirationLink: p.inspirationLink,
          planDetails: p.planDetails,
          status: p.status,
          createdBy: p.createdBy,
          clientApproved: p.clientApproved,
          clientFeedback: p.clientFeedback,
          views: p.views,
          likes: p.likes,
          shares: p.shares,
          saves: p.saves,
          comments: p.comments,
          reach: p.reach,
          metricsLoggedAt: p.metricsLoggedAt?.toISOString() ?? null,
        }))}
        initialMonth={months[0]}
        availableMonths={months}
        clientProfileId={clientProfileId}
      />

      <IgFeedPreview clientProfileId={clientProfileId} />
      </div>

      <ContentAnalyticsHistory
        allPosts={allTimePosts}
        analyticsWeeks={analyticsWeeks.map((w) => ({
          weekOf: w.weekOf.toISOString(),
          platform: w.platform,
          reach: w.reach,
          engagementRate: w.engagementRate,
          followerGrowth: w.followerGrowth,
        }))}
      />
    </div>
  );
}
