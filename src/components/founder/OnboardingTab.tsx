"use client";

import { useTransition } from "react";
import { toggleOnboardingStepAction } from "@/app/(founder)/clients/[id]/onboarding-actions";

function getLoomEmbedUrl(url: string): string | null {
  const match = url.match(/loom\.com\/share\/([a-zA-Z0-9]+)/);
  if (match) return `https://www.loom.com/embed/${match[1]}`;
  return null;
}

function getYouTubeEmbedUrl(url: string): string | null {
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]+)/);
  if (match) return `https://www.youtube.com/embed/${match[1]}`;
  return null;
}

function WelcomeVideoEmbed({ url }: { url: string }) {
  const embedUrl = getLoomEmbedUrl(url) ?? getYouTubeEmbedUrl(url);
  if (!embedUrl) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className="text-sm text-[#8C735A] underline underline-offset-2 hover:opacity-70 transition-opacity">
        {url}
      </a>
    );
  }
  return (
    <div className="relative w-full" style={{ paddingBottom: "56.25%" }}>
      <iframe
        src={embedUrl}
        className="absolute inset-0 w-full h-full rounded-xl"
        allowFullScreen
        allow="autoplay; fullscreen"
      />
    </div>
  );
}
type OnboardingStep = {
  id: string;
  step: number;
  status: string;
  completedAt: Date | null;
  agentDraftId: string | null;
};

type IntakeSummary = {
  submittedAt: Date | null;
  whatTheyDo: string;
  whoTheyServe: string;
  howLongTrading: string;
  currentRevenue: string;
  revenueGoal: string;
  biggestChallenge: string;
  whatTheyTried: string;
  whatIsWorking: string;
  whatIsNot: string;
  currentTools: string;
  teamSituation: string;
  contentPlatforms: string;
  workingHoursPerWeek: number | null;
  energyLevel: number | null;
  biggestPersonalBlock: string;
  goalOne: string;
  goalTwo: string;
  goalThree: string;
  successIn6Months: string;
  personalStory: string;
  clientsFeedback: string;
  industryBelief: string;
  dailyRoutine: string;
  mostProudOf: string;
  extraAnswers?: unknown;
} | null;

type FirstCallNotes = string | null;

type SocialMediaIntakeSummary = {
  primaryPlatform: string;
  currentFollowers: string;
  contentGoal: string;
  targetAudience: string;
  topPerformingContent: string;
  contentChallenges: string;
  brandVoice: string;
  competitorAccounts: string;
  postingFrequency: string;
  contentCreationTime: string;
  submittedAt: Date | null;
} | null;

type Props = {
  clientId: string;
  steps: OnboardingStep[];
  intake: IntakeSummary;
  firstCallNotes: FirstCallNotes;
  welcomeVideoUrl?: string | null;
  kickoffCallUrl?: string | null;
  packageType?: string;
  socialMediaIntake?: SocialMediaIntakeSummary;
  stepLabels?: string[];
  intakeToken?: string;
};

const defaultStepLabels: Record<number, string> = {
  1: "Welcome video sent",
  2: "App walkthrough sent",
  3: "Onboarding questionnaire sent",
  4: "Questionnaire received",
  5: "Goal setting questionnaire sent",
  6: "Goals received",
  7: "Instagram connected",
  8: "First call booked",
};

function stepStatusColour(status: string) {
  if (status === "complete") return "text-[#2D6A4F] bg-[#2D6A4F]/10";
  if (status === "pending") return "text-[#b0a89e] bg-[#F5F0E8]";
  return "text-[#C8B89A] bg-[#C8B89A]/10";
}

function StepRow({ clientId, stepNum, stepData, label }: {
  label?: string;
  clientId: string;
  stepNum: number;
  stepData?: OnboardingStep;
}) {
  const [pending, startTransition] = useTransition();
  const status = stepData?.status ?? "pending";
  const isComplete = status === "complete";

  function toggle() {
    startTransition(() => {
      toggleOnboardingStepAction(clientId, stepNum, status);
    });
  }

  return (
    <div className={`flex items-center gap-3 py-2.5 border-b border-[#F5F0E8] last:border-0 ${pending ? "opacity-50" : ""}`}>
      <button
        onClick={toggle}
        disabled={pending}
        className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-medium shrink-0 transition-all ${
          isComplete
            ? "bg-[#2D6A4F] text-white hover:bg-[#9B2335]"
            : "bg-[#EDEBE6] text-[#b0a89e] hover:bg-[#C8B89A]/30"
        }`}
        title={isComplete ? "Mark as pending" : "Mark as complete"}
      >
        {isComplete ? "✓" : stepNum}
      </button>
      <div className="flex-1 min-w-0">
        <p className={`text-sm ${isComplete ? "text-[#b0a89e] line-through" : "text-[#1A1917]"}`}>
          {label || defaultStepLabels[stepNum]}
        </p>
        {stepData?.completedAt && isComplete && (
          <p className="text-xs text-[#b0a89e] mt-0.5">
            {new Date(stepData.completedAt).toLocaleDateString("en-AU", {
              day: "numeric", month: "short", year: "numeric",
            })}
          </p>
        )}
      </div>
      {isComplete && (
        <span className="text-[10px] px-2 py-1 rounded-full tracking-wide text-[#2D6A4F] bg-[#2D6A4F]/10 shrink-0">
          done
        </span>
      )}
    </div>
  );
}

export function OnboardingTab({ clientId, steps, intake, firstCallNotes, welcomeVideoUrl, kickoffCallUrl, packageType, socialMediaIntake, stepLabels, intakeToken }: Props) {
  const intakeUrl = `/onboarding/${clientId}?t=${intakeToken ?? ""}`;
  const total = stepLabels?.length ?? 8;
  const stepNums = Array.from({ length: total }, (_, i) => i + 1);
  const completedCount = stepNums.filter(n => steps.find(s => s.step === n)?.status === "complete").length;

  return (
    <div className="space-y-6">
      {/* Step progress */}
      <div className="rounded-2xl border border-[#EDEBE6] p-5">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-[10px] tracking-[0.15em] text-[#b0a89e]">Onboarding progress</h3>
          <span className="text-[10px] text-[#b0a89e]">{completedCount}/{total} steps</span>
        </div>
        <div className="w-full h-1 bg-[#EDEBE6] rounded-full mb-5 overflow-hidden">
          <div
            className="h-full bg-[#2D6A4F] rounded-full transition-all"
            style={{ width: `${(completedCount / total) * 100}%` }}
          />
        </div>
        <div>
          {stepNums.map((stepNum) => (
            <StepRow
              key={stepNum}
              clientId={clientId}
              stepNum={stepNum}
              label={stepLabels?.[stepNum - 1]}
              stepData={steps.find((s) => s.step === stepNum)}
            />
          ))}
        </div>
      </div>

      {/* Welcome video */}
      {welcomeVideoUrl && (
        <div className="rounded-2xl border border-[#EDEBE6] p-5">
          <h3 className="text-[10px] tracking-[0.15em] text-[#b0a89e] mb-3">Welcome video</h3>
          <WelcomeVideoEmbed url={welcomeVideoUrl} />
        </div>
      )}

      {/* Kickoff call booking */}
      {kickoffCallUrl && (
        <div className="rounded-2xl border border-[#EDEBE6] p-5">
          <h3 className="text-[10px] tracking-[0.15em] text-[#b0a89e] mb-3">Kickoff call</h3>
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#1A1917]">Booking link set</p>
            <a
              href={kickoffCallUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[10px] tracking-[0.1em] px-4 py-2 rounded-lg bg-[#1A1917] text-white hover:bg-[#2C2520] transition-colors"
            >
              Open booking link ↗
            </a>
          </div>
        </div>
      )}

      {/* Legal docs */}
      <div className="rounded-2xl border border-[#EDEBE6] divide-y divide-[#EDEBE6]">
        <div className="p-5">
          <h3 className="text-[10px] tracking-[0.15em] text-[#b0a89e] mb-3">Terms & Conditions</h3>
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#1A1917]">
              {packageType === "social" ? "Social Media Strategy T&Cs" : "Consulting Partnership T&Cs"}
            </p>
            <a
              href={packageType === "social" ? "/terms/social" : "/terms/consulting"}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[10px] tracking-[0.1em] px-4 py-2 rounded-lg border border-[#EDEBE6] text-[#7a7268] hover:border-[#C8B89A] hover:text-[#1A1917] transition-colors"
            >
              View T&Cs ↗
            </a>
          </div>
        </div>
        <div className="p-5">
          <h3 className="text-[10px] tracking-[0.15em] text-[#b0a89e] mb-3">Privacy Policy</h3>
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#1A1917]">Privacy Policy</p>
            <a
              href="/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[10px] tracking-[0.1em] px-4 py-2 rounded-lg border border-[#EDEBE6] text-[#7a7268] hover:border-[#C8B89A] hover:text-[#1A1917] transition-colors"
            >
              View Policy ↗
            </a>
          </div>
        </div>
      </div>

      {/* Social media questionnaire (consulting clients only) */}
      {packageType !== "social" && (
        <div className="rounded-2xl border border-[#EDEBE6] p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[10px] tracking-[0.15em] text-[#b0a89e]">Social media questionnaire</h3>
            {socialMediaIntake?.submittedAt && (
              <span className="text-[10px] text-[#2D6A4F] bg-[#2D6A4F]/10 px-2 py-1 rounded-full">
                Submitted {new Date(socialMediaIntake.submittedAt).toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" })}
              </span>
            )}
          </div>
          {socialMediaIntake?.submittedAt ? (
            <div className="space-y-3">
              {[
                { label: "Primary platform", value: socialMediaIntake.primaryPlatform },
                { label: "Current followers", value: socialMediaIntake.currentFollowers },
                { label: "Content goal", value: socialMediaIntake.contentGoal },
                { label: "Target audience", value: socialMediaIntake.targetAudience },
                { label: "Top performing content", value: socialMediaIntake.topPerformingContent },
                { label: "Content challenges", value: socialMediaIntake.contentChallenges },
                { label: "Brand voice", value: socialMediaIntake.brandVoice },
                { label: "Competitor accounts", value: socialMediaIntake.competitorAccounts },
                { label: "Posting frequency", value: socialMediaIntake.postingFrequency },
                { label: "Time available for content", value: socialMediaIntake.contentCreationTime },
              ].filter(f => f.value).map(({ label, value }) => (
                <div key={label} className="border-b border-[#F5F0E8] pb-2 last:border-0 last:pb-0">
                  <p className="text-[10px] tracking-[0.1em] text-[#b0a89e]">{label}</p>
                  <p className="text-sm text-[#1A1917] mt-0.5 leading-relaxed">{value}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#b0a89e]">Not yet submitted: the client will complete this in their portal.</p>
          )}
        </div>
      )}

      {/* Intake form link */}
      <div className="rounded-2xl border border-[#EDEBE6] p-5">
        <h3 className="text-[10px] tracking-[0.15em] text-[#b0a89e] mb-3">
          Old public intake link (optional, no longer part of onboarding)
        </h3>
        <div className="flex items-center justify-between">
          <div>
            {intake?.submittedAt ? (
              <p className="text-sm text-[#2D6A4F]">
                Submitted {new Date(intake.submittedAt).toLocaleDateString("en-AU", {
                  day: "numeric", month: "long", year: "numeric"
                })}
              </p>
            ) : (
              <p className="text-sm text-[#b0a89e]">Not yet submitted</p>
            )}
          </div>
          <a
            href={intakeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[10px] tracking-[0.1em] px-4 py-2 rounded-lg border border-[#EDEBE6] text-[#7a7268] hover:border-[#C8B89A] hover:text-[#1A1917] transition-colors"
          >
            Open intake form ↗
          </a>
        </div>
      </div>

      {/* Intake answers */}
      {intake?.submittedAt && (
        <div className="rounded-2xl border border-[#EDEBE6] p-5 space-y-6">
          <h3 className="text-[10px] tracking-[0.15em] text-[#b0a89e]">Intake answers</h3>

          {Array.isArray(intake.extraAnswers) && (intake.extraAnswers as { question: string; answer: string }[]).filter((a) => a?.answer).length > 0 && (
            <div className="space-y-2">
              <p className="text-[10px] tracking-[0.12em] text-[#b0a89e]">Extra questions</p>
              {(intake.extraAnswers as { question: string; answer: string }[]).filter((a) => a?.answer).map((a, i) => (
                <div key={i}>
                  <p className="text-xs text-[#7a7268]">{a.question}</p>
                  <p className="text-sm text-[#1A1917] whitespace-pre-wrap">{a.answer}</p>
                </div>
              ))}
            </div>
          )}

          {[
            { section: "The Business", fields: [
              { label: "What they do", value: intake.whatTheyDo },
              { label: "Who they serve", value: intake.whoTheyServe },
              { label: "How long trading", value: intake.howLongTrading },
              { label: "Current revenue", value: intake.currentRevenue },
              { label: "Revenue goal", value: intake.revenueGoal },
              { label: "Team situation", value: intake.teamSituation },
              { label: "Current tools", value: intake.currentTools },
              { label: "Content platforms", value: intake.contentPlatforms },
              { label: "Working hours/week", value: intake.workingHoursPerWeek ? `${intake.workingHoursPerWeek} hrs` : "" },
            ]},
            { section: "Challenges & Goals", fields: [
              { label: "Biggest challenge", value: intake.biggestChallenge },
              { label: "What they've tried", value: intake.whatTheyTried },
              { label: "What is working", value: intake.whatIsWorking },
              { label: "What is not working", value: intake.whatIsNot },
              { label: "Goal 1", value: intake.goalOne },
              { label: "Goal 2", value: intake.goalTwo },
              { label: "Goal 3", value: intake.goalThree },
              { label: "Success in 6 months", value: intake.successIn6Months },
            ]},
            { section: "Personal & Mindset", fields: [
              { label: "Energy level", value: intake.energyLevel ? `${intake.energyLevel}/10` : "" },
              { label: "Biggest personal block", value: intake.biggestPersonalBlock },
              { label: "Daily routine", value: intake.dailyRoutine },
              { label: "Most proud of", value: intake.mostProudOf },
              { label: "Personal story", value: intake.personalStory },
              { label: "Client feedback", value: intake.clientsFeedback },
              { label: "Industry belief", value: intake.industryBelief },
            ]},
          ].map(({ section, fields }) => {
            const filled = fields.filter(f => f.value);
            if (filled.length === 0) return null;
            return (
              <div key={section}>
                <p className="text-[10px] tracking-[0.12em] text-[#C8B89A] mb-3">{section}</p>
                <div className="space-y-3">
                  {filled.map(({ label, value }) => (
                    <div key={label} className="border-b border-[#F5F0E8] pb-3 last:border-0 last:pb-0">
                      <p className="text-[10px] tracking-[0.1em] text-[#b0a89e] mb-1">{label}</p>
                      <p className="text-sm text-[#1A1917] leading-6">{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* First call notes (founderNote from step 3) */}
      {firstCallNotes && (
        <div className="rounded-2xl bg-[#C8B89A]/10 border border-[#C8B89A]/30 p-5">
          <h3 className="text-[10px] tracking-[0.15em] text-[#C8B89A] mb-3">
            First call notes
          </h3>
          <p className="text-sm text-[#7a7268] leading-7 whitespace-pre-wrap">{firstCallNotes}</p>
        </div>
      )}
    </div>
  );
}
