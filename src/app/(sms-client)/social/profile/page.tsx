import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { ProfileEditor } from "./ProfileEditor";

export default async function ProfilePage() {
  const session = await requireAuth("client");
  if (!session.clientProfileId) redirect("/login");

  const [client, intake, socialIntake] = await Promise.all([
    prisma.clientProfile.findUnique({
      where: { id: session.clientProfileId },
      select: { founderName: true, businessName: true, instagram: true },
    }),
    prisma.businessContextIntake.findUnique({
      where: { clientProfileId: session.clientProfileId },
    }),
    prisma.socialMediaContextIntake.findUnique({
      where: { clientProfileId: session.clientProfileId },
    }),
  ]);

  if (!client) redirect("/login");

  return (
    <div className="space-y-10">
      <div>
        <p className="text-[9px] tracking-[0.22em] uppercase text-[#b0a89e]">Your brand</p>
        <h1 className="mt-1 text-3xl font-[200] text-[#1A1917] tracking-tight">Brand Profile</h1>
        <p className="mt-2 text-sm text-[#7a7268] font-[300] leading-relaxed max-w-xl">
          Everything your strategy is built on. Keep this updated so your strategist always has the full picture.
        </p>
      </div>

      <ProfileEditor
        intake={intake ? {
          whatTheyDo: intake.whatTheyDo,
          whoTheyServe: intake.whoTheyServe,
          biggestChallenge: intake.biggestChallenge,
          goalOne: intake.goalOne,
          goalTwo: intake.goalTwo,
          goalThree: intake.goalThree,
          personalStory: intake.personalStory,
          industryBelief: intake.industryBelief,
          clientsFeedback: intake.clientsFeedback,
        } : null}
        socialIntake={socialIntake ? {
          primaryPlatform: socialIntake.primaryPlatform,
          currentFollowers: socialIntake.currentFollowers,
          contentGoal: socialIntake.contentGoal,
          targetAudience: socialIntake.targetAudience,
          brandVoice: socialIntake.brandVoice,
          contentChallenges: socialIntake.contentChallenges,
          postingFrequency: socialIntake.postingFrequency,
        } : null}
      />
    </div>
  );
}
