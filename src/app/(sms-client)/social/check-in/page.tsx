import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { SocialCheckInForm } from "@/components/client/SocialCheckInForm";

export default async function SocialCheckInPage() {
  const session = await requireAuth("client");
  if (!session.clientProfileId) redirect("/login");

  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - weekStart.getDay() + 1);
  weekStart.setHours(0, 0, 0, 0);

  const thisWeek = await prisma.checkIn.findFirst({
    where: { clientProfileId: session.clientProfileId, createdAt: { gte: weekStart } },
  });

  return (
    <div className="max-w-xl space-y-10 py-4">
      <div className="border-b border-[#EDEBE6] pb-6">
        <p className="text-[9px] tracking-[0.22em] uppercase text-[#b0a89e] mb-1">Social Strategy</p>
        <h1 className="text-4xl font-[300] text-[#1A1917]">Weekly Check-in</h1>
        <p className="mt-2 text-sm text-[#b0a89e]">Due Sunday by 8pm · takes 3–5 minutes</p>
      </div>

      {thisWeek ? (
        <div className="rounded-2xl border border-[#2D6A4F]/25 bg-[#2D6A4F]/5 px-5 py-4 flex items-center gap-3">
          <span className="w-1.5 h-1.5 rounded-full bg-[#2D6A4F] shrink-0" />
          <p className="text-sm text-[#2D6A4F]">Check-in submitted this week ✓</p>
        </div>
      ) : (
        <SocialCheckInForm clientProfileId={session.clientProfileId} />
      )}
    </div>
  );
}
