import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth";
import { StoryOutlinesList } from "@/components/client/StoryOutlinesList";

export const dynamic = "force-dynamic";
export const metadata = { title: "Story Outlines · Pivot Co." };

export default async function StoryOutlinesPage() {
  const session = await requireAuth("client");
  if (!session.clientProfileId) redirect("/login");
  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="text-4xl font-[200] text-[#1A1917]">Story Outlines</h1>
        <p className="mt-1.5 text-sm text-[#7a7268]">Pick a month, then open any story to see its outline</p>
      </div>
      <StoryOutlinesList clientProfileId={session.clientProfileId} />
    </div>
  );
}
