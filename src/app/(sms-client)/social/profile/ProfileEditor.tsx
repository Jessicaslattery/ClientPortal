"use client";

import { useState, useActionState, useEffect, useRef } from "react";
import { updateBusinessIntakeAction, updateSocialIntakeAction } from "./actions";

type BusinessIntake = {
  whatTheyDo: string;
  whoTheyServe: string;
  biggestChallenge: string;
  goalOne: string;
  goalTwo: string;
  goalThree: string;
  personalStory: string;
  industryBelief: string;
  clientsFeedback: string;
};

type SocialIntake = {
  primaryPlatform: string;
  currentFollowers: string;
  contentGoal: string;
  targetAudience: string;
  brandVoice: string;
  contentChallenges: string;
  postingFrequency: string;
};

function Field({ label, name, value, multiline }: { label: string; name: string; value: string; multiline?: boolean }) {
  const cls = "w-full bg-[#FAFAF8] border border-[#EDEBE6] rounded-xl px-4 py-3 text-sm text-[#1A1917] placeholder:text-[#b0a89e] focus:outline-none focus:border-[#C8B89A]/60 transition-colors font-[300]";
  return (
    <div>
      <label className="block text-[9px] tracking-[0.18em] uppercase text-[#b0a89e] mb-1.5">{label}</label>
      {multiline ? (
        <textarea name={name} defaultValue={value} rows={3} className={cls} />
      ) : (
        <input type="text" name={name} defaultValue={value} className={cls} />
      )}
    </div>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="border border-[#EDEBE6] rounded-2xl overflow-hidden">
      <div className="px-6 py-4 bg-[#F5F3EF] border-b border-[#EDEBE6]">
        <p className="text-[9px] tracking-[0.22em] uppercase text-[#8C735A] font-[400]">{label}</p>
      </div>
      <div className="px-6 py-5 space-y-5">{children}</div>
    </div>
  );
}

export function ProfileEditor({
  intake,
  socialIntake,
}: {
  intake: BusinessIntake | null;
  socialIntake: SocialIntake | null;
}) {
  const [editing, setEditing] = useState<"business" | "social" | null>(null);
  const [bizState, bizAction, bizPending] = useActionState(updateBusinessIntakeAction, {});
  const [socState, socAction, socPending] = useActionState(updateSocialIntakeAction, {});
  const bizRef = useRef<HTMLFormElement>(null);
  const socRef = useRef<HTMLFormElement>(null);

  useEffect(() => { if (bizState.success) setEditing(null); }, [bizState.success]);
  useEffect(() => { if (socState.success) setEditing(null); }, [socState.success]);

  const b = intake ?? { whatTheyDo: "", whoTheyServe: "", biggestChallenge: "", goalOne: "", goalTwo: "", goalThree: "", personalStory: "", industryBelief: "", clientsFeedback: "" };
  const s = socialIntake ?? { primaryPlatform: "", currentFollowers: "", contentGoal: "", targetAudience: "", brandVoice: "", contentChallenges: "", postingFrequency: "" };

  return (
    <div className="space-y-6">
      {/* Business section */}
      {editing === "business" ? (
        <form ref={bizRef} action={bizAction}>
          <Section label="Your business">
            <Field label="What you do" name="whatTheyDo" value={b.whatTheyDo} multiline />
            <Field label="Who you serve" name="whoTheyServe" value={b.whoTheyServe} multiline />
            <Field label="Biggest challenge with content" name="biggestChallenge" value={b.biggestChallenge} multiline />
            <div className="grid grid-cols-1 gap-4">
              <Field label="Goal 1" name="goalOne" value={b.goalOne} />
              <Field label="Goal 2" name="goalTwo" value={b.goalTwo} />
              <Field label="Goal 3" name="goalThree" value={b.goalThree} />
            </div>
            <Field label="Your story" name="personalStory" value={b.personalStory} multiline />
            <Field label="What you believe that your industry won't say" name="industryBelief" value={b.industryBelief} multiline />
            <Field label="What clients say about you" name="clientsFeedback" value={b.clientsFeedback} multiline />
            {bizState.error && <p className="text-xs text-[#9B2335]">{bizState.error}</p>}
            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={bizPending}
                className="px-5 py-2.5 rounded-2xl bg-[#1A1917] text-white text-xs tracking-[0.08em] hover:bg-[#2C2520] transition-colors disabled:opacity-40"
              >
                {bizPending ? "Saving…" : "Save"}
              </button>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-5 py-2.5 rounded-2xl border border-[#EDEBE6] text-xs text-[#7a7268] hover:bg-[#F5F3EF] transition-colors"
              >
                Cancel
              </button>
            </div>
          </Section>
        </form>
      ) : (
        <div className="border border-[#EDEBE6] rounded-2xl overflow-hidden">
          <div className="px-6 py-4 bg-[#F5F3EF] border-b border-[#EDEBE6] flex items-center justify-between">
            <p className="text-[9px] tracking-[0.22em] uppercase text-[#8C735A] font-[400]">Your business</p>
            <button
              onClick={() => setEditing("business")}
              className="text-[10px] text-[#8C735A] hover:opacity-70 transition-opacity"
            >
              Edit
            </button>
          </div>
          <div className="px-6 py-5 space-y-5">
            {[
              { label: "What you do", value: b.whatTheyDo },
              { label: "Who you serve", value: b.whoTheyServe },
              { label: "Biggest challenge", value: b.biggestChallenge },
              { label: "Goal 1", value: b.goalOne },
              { label: "Goal 2", value: b.goalTwo },
              { label: "Goal 3", value: b.goalThree },
              { label: "Your story", value: b.personalStory },
              { label: "Industry belief", value: b.industryBelief },
              { label: "What clients say", value: b.clientsFeedback },
            ].filter((f) => f.value).map((f) => (
              <div key={f.label}>
                <p className="text-[9px] tracking-[0.18em] uppercase text-[#b0a89e] mb-1.5">{f.label}</p>
                <p className="text-sm text-[#1A1917] font-[300] leading-relaxed">{f.value}</p>
              </div>
            ))}
            {!b.whatTheyDo && !b.whoTheyServe && (
              <p className="text-xs text-[#b0a89e]">
                Nothing added yet — click <button onClick={() => setEditing("business")} className="text-[#8C735A] underline underline-offset-2">Edit</button> to fill in your profile.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Social section */}
      {editing === "social" ? (
        <form ref={socRef} action={socAction}>
          <Section label="Social media context">
            <Field label="Primary platform" name="primaryPlatform" value={s.primaryPlatform} />
            <Field label="Current followers" name="currentFollowers" value={s.currentFollowers} />
            <Field label="Content goal" name="contentGoal" value={s.contentGoal} multiline />
            <Field label="Target audience" name="targetAudience" value={s.targetAudience} multiline />
            <Field label="Brand voice" name="brandVoice" value={s.brandVoice} multiline />
            <Field label="Content challenges" name="contentChallenges" value={s.contentChallenges} multiline />
            <Field label="Posting frequency" name="postingFrequency" value={s.postingFrequency} />
            {socState.error && <p className="text-xs text-[#9B2335]">{socState.error}</p>}
            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={socPending}
                className="px-5 py-2.5 rounded-2xl bg-[#1A1917] text-white text-xs tracking-[0.08em] hover:bg-[#2C2520] transition-colors disabled:opacity-40"
              >
                {socPending ? "Saving…" : "Save"}
              </button>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-5 py-2.5 rounded-2xl border border-[#EDEBE6] text-xs text-[#7a7268] hover:bg-[#F5F3EF] transition-colors"
              >
                Cancel
              </button>
            </div>
          </Section>
        </form>
      ) : (
        <div className="border border-[#EDEBE6] rounded-2xl overflow-hidden">
          <div className="px-6 py-4 bg-[#F5F3EF] border-b border-[#EDEBE6] flex items-center justify-between">
            <p className="text-[9px] tracking-[0.22em] uppercase text-[#8C735A] font-[400]">Social media context</p>
            <button
              onClick={() => setEditing("social")}
              className="text-[10px] text-[#8C735A] hover:opacity-70 transition-opacity"
            >
              Edit
            </button>
          </div>
          <div className="px-6 py-5 space-y-5">
            {[
              { label: "Primary platform", value: s.primaryPlatform },
              { label: "Current followers", value: s.currentFollowers },
              { label: "Content goal", value: s.contentGoal },
              { label: "Target audience", value: s.targetAudience },
              { label: "Brand voice", value: s.brandVoice },
              { label: "Content challenges", value: s.contentChallenges },
              { label: "Posting frequency", value: s.postingFrequency },
            ].filter((f) => f.value).map((f) => (
              <div key={f.label}>
                <p className="text-[9px] tracking-[0.18em] uppercase text-[#b0a89e] mb-1.5">{f.label}</p>
                <p className="text-sm text-[#1A1917] font-[300] leading-relaxed">{f.value}</p>
              </div>
            ))}
            {!s.primaryPlatform && !s.contentGoal && (
              <p className="text-xs text-[#b0a89e]">
                Nothing added yet — click <button onClick={() => setEditing("social")} className="text-[#8C735A] underline underline-offset-2">Edit</button> to fill in your social context.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
