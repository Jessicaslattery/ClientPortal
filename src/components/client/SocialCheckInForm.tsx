"use client";

import { FormDraft } from "@/components/client/FormDraft";

import { t } from "@/lib/labels";

import { useState, useActionState } from "react";
import { submitSocialCheckIn } from "@/app/(client)/check-in/actions";

type Props = { clientProfileId: string };
const initialState = { error: "" };

function Section({ number, title, children }: { number: number; title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-[#EDEBE6] p-6 sm:p-8 space-y-8">
      <div className="flex items-center gap-3">
        <span className="w-5 h-5 rounded-full border border-[#EDEBE6] flex items-center justify-center text-[9px] text-[#b0a89e] tabular-nums shrink-0">
          {number}
        </span>
        <h2 className="text-[10px] tracking-[0.15em] uppercase text-[#7a7268]">{t(title)}</h2>
      </div>
      {children}
    </div>
  );
}

function NumberField({ label, name }: { label: string; name: string }) {
  const [v, setV] = useState("");
  return (
    <div className="space-y-3">
      <label className="block text-sm text-[#1A1917] leading-6">{t(label)}</label>
      <input
        type="number"
        name={name}
        min={0}
        value={v}
        onChange={(e) => setV(e.target.value)}
        placeholder="0"
        className="w-full bg-[#FFFFFF] border border-[#EDEBE6] rounded-2xl px-4 py-2.5 text-sm text-[#1A1917] placeholder:text-[#b0a89e] focus:outline-none focus:border-[#C8B89A]/40"
      />
    </div>
  );
}

function TextField({ label, name, placeholder, rows = 3, required = false }: { label: string; name: string; placeholder?: string; rows?: number; required?: boolean }) {
  return (
    <div className="space-y-3">
      <label className="block text-sm text-[#1A1917] leading-6">
        {t(label)}
        {!required && <span className="ml-1.5 text-[#b0a89e]">(optional)</span>}
      </label>
      <textarea
        name={name}
        rows={rows}
        required={required}
        placeholder={placeholder ? t(placeholder) : undefined}
        className="w-full bg-[#FFFFFF] border border-[#EDEBE6] rounded-2xl px-5 py-4 text-sm text-[#1A1917] placeholder:text-[#b0a89e] focus:outline-none focus:border-[#C8B89A]/40 resize-none leading-6"
      />
    </div>
  );
}

export function SocialCheckInForm({ clientProfileId }: Props) {
  const [confidence, setConfidence] = useState(7);
  const submitWithId = submitSocialCheckIn.bind(null, clientProfileId);
  const [state, formAction, pending] = useActionState(submitWithId, initialState);

  return (
    <form action={formAction} className="space-y-8">
      <FormDraft name="social-checkin" />
      <input type="hidden" name="confidenceScore" value={confidence} />

      {/* Section 1 · Content this week */}
      <Section number={1} title="Content this week">
        <div className="grid grid-cols-2 gap-4">
          <NumberField label="Feed posts from your plan posted this week" name="postsFromPlan" />
          <NumberField label="Days you posted Stories this week (0–7)" name="storyDays" />
        </div>
        <TextField
          label="If you skipped or changed anything from the plan, what and why?"
          name="skippedOrChanged"
          placeholder="No time, didn't feel right, filming was hard…"
        />
        <TextField
          label="Which post or Story did best this week?"
          name="bestPost"
          placeholder="Link it, screenshot it, or describe it, and what made it work"
          rows={2}
        />
        <TextField
          label="Which post or Story flopped, or felt hard to make?"
          name="hardPost"
          placeholder="What made it difficult?"
          rows={2}
        />
      </Section>

      {/* Section 2 · Results from social */}
      <Section number={2} title="Results from social">
        <div className="grid grid-cols-2 gap-4">
          <NumberField label="Follower change this week (use negative for loss)" name="followerChange" />
          <NumberField label="DMs or enquiries from social" name="dmsFromSocial" />
          <NumberField label="Sales calls or bookings from social" name="salesCallsFromSocial" />
          <NumberField label="New clients or sales from social" name="clientsFromSocial" />
        </div>
      </Section>

      {/* Section 3 · Next week */}
      <Section number={3} title="Next week">
        <TextField
          label="Anything happening next week we should know about?"
          name="nextWeekHighlights"
          placeholder="Launch, event, promo, client win, time away…"
        />
        <TextField
          label="Any wins, client results or behind-the-scenes moments from this week we can turn into content?"
          name="contentWins"
          placeholder="Anything good that happened this week, big or small"
        />
        <TextField
          label="Any questions to save for your monthly call?"
          name="monthlyCallQuestions"
        />

        {/* Confidence score */}
        <div>
          <style>{`
            .pivot-slider::-webkit-slider-thumb { appearance: none; width: 14px; height: 14px; border-radius: 50%; background: #8C735A; cursor: pointer; }
            .pivot-slider::-moz-range-thumb { width: 14px; height: 14px; border-radius: 50%; background: #8C735A; cursor: pointer; border: none; }
          `}</style>
          <div className="flex items-center justify-between mb-3">
            <label className="block text-sm text-[#1A1917] leading-6">
              How confident do you feel with your content right now?
            </label>
            <span className="text-2xl font-[300] tracking-wide text-[#C8B89A] tabular-nums w-6 text-right">
              {confidence}
            </span>
          </div>
          <input
            type="range"
            name="confidenceSlider"
            min={1}
            max={10}
            value={confidence}
            onChange={(e) => setConfidence(Number(e.target.value))}
            className="pivot-slider w-full cursor-pointer"
            style={{
              appearance: "none",
              height: "1px",
              background: `linear-gradient(to right, #C8B89A ${(confidence - 1) / 9 * 100}%, #EDEBE6 ${(confidence - 1) / 9 * 100}%)`,
            }}
          />
          <div className="flex justify-between mt-2">
            <span className="text-[9px] text-[#b0a89e]">1 · Not at all confident</span>
            <span className="text-[9px] text-[#b0a89e]">10 · Fully on track</span>
          </div>
        </div>
      </Section>

      {state.error && <p className="text-xs text-[#9B2335] px-1">{state.error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-2xl bg-[#1A1917] text-[#FAFAF8] px-6 py-3.5 text-xs tracking-[0.15em] uppercase font-medium hover:bg-[#2C2520] transition-colors disabled:opacity-50"
      >
        {pending ? "Submitting…" : "Submit check-in"}
      </button>
    </form>
  );
}
