import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";
import { FounderContentCalendar } from "@/components/founder/FounderContentCalendar";
import { IgFeedPreview } from "@/components/IgFeedPreview";
import { PostPlannerTable } from "@/components/founder/PostPlannerTable";

export default async function ClientSocialPlanningPage({
  params,
  searchParams,
}: {
  params: Promise<{ clientId: string }>;
  searchParams: Promise<{ month?: string; tab?: string }>;
}) {
  await requireAuth("founder");
  const { clientId } = await params;
  const { month: monthParam, tab: tabParam } = await searchParams;
  const activeTab: "posts" | "stories" | "planner" = tabParam === "planner" ? "planner" : tabParam === "stories" ? "stories" : "posts";

  const client = await prisma.clientProfile.findUnique({
    where: { id: clientId },
    select: { id: true, founderName: true, businessName: true, brandProfile: true, socialGoals: true },
  });
  if (!client) notFound();

  const now = new Date();
  const month = monthParam ?? `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const [year, m] = month.split("-").map(Number);
  const monthLabel = new Date(year, m - 1, 1).toLocaleDateString("en-AU", { month: "long", year: "numeric" });

  const prevDate = new Date(year, m - 2, 1);
  const nextDate = new Date(year, m, 1);
  const prevMonth = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, "0")}`;
  const nextMonth = `${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(2, "0")}`;

  const [monthPosts, allMonths] = await Promise.all([
    prisma.contentPost.findMany({
      where: { clientProfileId: clientId, month },
      orderBy: { postDate: "asc" },
    }),
    prisma.contentPost.findMany({
      where: { clientProfileId: clientId },
      select: { month: true },
      distinct: ["month"],
      orderBy: { month: "desc" },
    }),
  ]);

  const posts = activeTab === "planner" ? monthPosts.filter((p) => p.contentType !== "story") : monthPosts.filter((p) => (p.contentType === "story") === (activeTab === "stories"));
  const storyCount = monthPosts.filter((p) => p.contentType === "story").length;
  const postCount = monthPosts.length - storyCount;

  // Opened without a month and this month is empty: jump to the nearest month that has content.
  if (!monthParam && monthPosts.length === 0 && allMonths.length > 0) {
    const months = allMonths.map((a) => a.month).sort();
    const target = months.find((x) => x >= month) ?? months[months.length - 1];
    if (target && target !== month) redirect(`/social-planning/${clientId}?month=${target}${tabParam ? `&tab=${tabParam}` : ""}`);
  }

  const tabHref = (t: string) => `/social-planning/${clientId}?month=${month}&tab=${t}`;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-1">
          <Link href="/social-planning" className="text-xs text-[#b0a89e] hover:text-[#7a7268] transition-colors">
            Content Planner
          </Link>
          <span className="text-[#EDEBE6]">/</span>
          <span className="text-xs text-[#7a7268]">{client.founderName}</span>
        </div>
        <div className="flex items-end justify-between mt-1 border-b border-[#EDEBE6] pb-6">
          <div>
            <h1 className="text-4xl font-[300] text-[#1A1917]">{client.founderName}</h1>
            <p className="mt-1 text-sm text-[#b0a89e]">{client.businessName}</p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={`/social-planning/${clientId}?month=${prevMonth}&tab=${activeTab}`}
              className="px-3 py-1.5 rounded-xl border border-[#EDEBE6] text-[#7a7268] text-xs hover:border-[#8C735A]/40 transition-colors"
            >←</Link>
            <span className="text-sm text-[#1A1917] min-w-[140px] text-center">{monthLabel}</span>
            <Link
              href={`/social-planning/${clientId}?month=${nextMonth}&tab=${activeTab}`}
              className="px-3 py-1.5 rounded-xl border border-[#EDEBE6] text-[#7a7268] text-xs hover:border-[#8C735A]/40 transition-colors"
            >→</Link>
          </div>
        </div>
      </div>

      {/* Tab switcher */}
      <div className="flex gap-1 p-1 bg-[#F5F2ED] rounded-xl w-fit">
        {([["posts", `Posts (${postCount})`], ["stories", `Stories (${storyCount})`], ["planner", "Planner"]] as const).map(([t, label]) => (
          <Link
            key={t}
            href={tabHref(t)}
            className={`px-4 py-1.5 rounded-lg text-xs tracking-[0.08em] transition-colors ${
              activeTab === t ? "bg-white text-[#1A1917] shadow-sm" : "text-[#7a7268] hover:text-[#1A1917]"
            }`}
          >
            {label}
          </Link>
        ))}
      </div>

      {/* Content */}
      {activeTab === "planner" ? (
        <PostPlannerTable
          clientProfileId={clientId}
          month={month}
          initialPosts={posts.map((p) => ({
            id: p.id,
            postDate: p.postDate.toISOString(),
            contentType: p.contentType,
            funnel: p.funnel,
            topic: p.topic,
            hook: p.hook,
            inspirationLink: p.inspirationLink ?? null,
            pillarTag: p.pillarTag ?? null,
            status: p.status,
          }))}
        />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_290px] gap-6 items-start">
        <FounderContentCalendar
          posts={posts.map((p) => ({
            id: p.id,
            postDate: p.postDate.toISOString(),
            contentType: p.contentType,
            funnel: p.funnel,
            topic: p.topic,
            hook: p.hook,
            hookType: p.hookType,
            desiredOutcome: p.desiredOutcome,
            status: p.status,
            createdBy: p.createdBy,
            clientApproved: p.clientApproved,
            clientFeedback: p.clientFeedback,
            inspirationLink: p.inspirationLink,
            planDetails: p.planDetails,
            likes: p.likes,
            comments: p.comments,
            reposts: p.reposts,
            shares: p.shares,
            saves: p.saves,
            views: p.views,
            reach: p.reach,
            profileVisits: p.profileVisits,
            follows: p.follows,
            metricsLoggedAt: p.metricsLoggedAt?.toISOString() ?? null,
            publishedLink: p.publishedLink,
            productionStage: p.productionStage,
          }))}
          clientProfileId={clientId}
          month={month}
          only={activeTab === "stories" ? "story" : "post"}
        />
        <Suspense fallback={<div className="mx-auto w-[270px] h-[560px] rounded-[44px] bg-[#F5F2ED]" />}><IgFeedPreview clientProfileId={clientId} /></Suspense>
        </div>
      )}
    </div>
  );
}
