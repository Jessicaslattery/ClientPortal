import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { PostSchedule, type PostItem } from "@/components/sms/PostSchedule";

const PILLAR_COLORS: Record<string, string> = {
  "Education & Tips":          "#2D5F8A",
  "Behind the Scenes":         "#8C735A",
  "Client Transformations":    "#2D6A4F",
  "Offers & Services":         "#9B4F2A",
  "Community & Connection":    "#5A3B7A",
  "Education":                 "#2D5F8A",
  "Social Proof":              "#2D6A4F",
  "Promo":                     "#9B4F2A",
  "Entertainment":             "#7B746B",
  "Personal Brand":            "#7B746B",
  "training":                  "#2D5F8A",
  "nutrition":                 "#2D6A4F",
  "results":                   "#8C735A",
  "personal_brand":            "#7B746B",
};

function formatDate(d: Date | null | undefined, fallback: string): string {
  if (!d) return fallback;
  return d.toISOString().split("T")[0];
}

export default async function SmsPostsPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  const session = await requireAuth("client");
  if (!session.clientProfileId) redirect("/login");

  const { month: monthParam } = await searchParams;
  const now = new Date();
  const month = monthParam ?? `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  const smsProfile = await prisma.smsClientProfile.findUnique({
    where: { clientProfileId: session.clientProfileId },
    include: {
      monthPlans: {
        where: { month },
        include: {
          postOutlines: { orderBy: { position: "asc" } },
        },
      },
    },
  });

  const monthLabel = new Date(`${month}-01`).toLocaleDateString("en-AU", { month: "long", year: "numeric" });

  if (!smsProfile || smsProfile.monthPlans.length === 0) {
    return (
      <div className="space-y-8">
        <div>
          <p className="text-[9px] tracking-[0.22em] uppercase text-[#b0a89e]">Content</p>
          <h1 className="mt-1 text-3xl font-[200] text-[#1A1917] tracking-tight">{monthLabel} Posts</h1>
        </div>
        <div className="rounded-2xl border border-dashed border-[#EDEBE6] p-12 text-center">
          <p className="text-sm text-[#b0a89e]">No posts planned for {monthLabel} yet.</p>
          <p className="text-xs text-[#b0a89e]/70 mt-1">Your strategist will add your content plan here.</p>
        </div>
      </div>
    );
  }

  const plan = smsProfile.monthPlans[0];
  const posts: PostItem[] = plan.postOutlines.map((p) => ({
    id: p.id,
    title: p.title,
    caption: p.hook ?? "",
    date: formatDate(p.publishDate, `${month}-01`),
    format: (p.format as PostItem["format"]) ?? "reel",
    pillar: p.pillar,
    status: p.status === "posted" ? "posted" : "scheduled",
    likes: p.likes ?? undefined,
    saves: p.saves ?? undefined,
    reach: p.reach ?? undefined,
    color: PILLAR_COLORS[p.pillar] ?? "#7B746B",
    notes: p.cta ?? undefined,
  }));

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[9px] tracking-[0.22em] uppercase text-[#b0a89e]">Content</p>
        <h1 className="mt-1 text-3xl font-[200] text-[#1A1917] tracking-tight">{monthLabel} Posts</h1>
      </div>
      <PostSchedule posts={posts} month={month} />
    </div>
  );
}
