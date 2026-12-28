"use client";

import { FormDraft } from "@/components/client/FormDraft";

import { t } from "@/lib/labels";

import { useState, useActionState } from "react";
import { submitConsultingCheckIn } from "@/app/(client)/check-in/actions";

type Props = { clientProfileId: string; socials?: boolean };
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

function NumberField({ label, name, prefix }: { label: string; name: string; prefix?: string }) {
  const [v, setV] = useState("");
  return (
    <div className="space-y-3">
      <label className="block text-sm text-[#1A1917] leading-6">{t(label)}</label>
      <div className="relative">
        {prefix && (
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-[#b0a89e]">{prefix}</span>
        )}
        <input
          type="number"
          name={name}
          min={0}
          value={v}
          onChange={(e) => setV(e.target.value)}
          placeholder="0"
          className={`w-full bg-[#FFFFFF] border border-[#EDEBE6] rounded-2xl py-2.5 text-sm text-[#1A1917] placeholder:text-[#b0a89e] focus:outline-none focus:border-[#C8B89A]/40 ${prefix ? "pl-7 pr-4" : "px-4"}`}
        />
      </div>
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

export function ConsultingCheckInForm({ clientProfileId, socials = false }: Props) {
  const [energy, setEnergy] = useState(7);
  const submitWithId = submitConsultingCheckIn.bind(null, clientProfileId);
  const [state, formAction, pending] = useActionState(submitWithId, initialState);

  return (
    <form action={formAction} className="space-y-8">
      <FormDraft name="consulting-checkin" />
      <input type="hidden" name="energyScore" value={energy} />

      {/* Section 1 · Revenue and sales */}
      <Section number={1} title="Revenue and sales">
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <NumberField label="Total revenue last week ($)" name="revenue" prefix="$" />
          </div>
          <NumberField label="New enquiries or leads" name="leads" />
          <NumberField label="Sales calls booked" name="callsBooked" />
          <NumberField label="Sales calls that converted" name="callsConverted" />
          <NumberField label="Current active clients" name="currentClients" />
        </div>
        <TextField
          label="New clients signed, and the value of each"
          name="newClientsDetail"
          placeholder="e.g. 1 client · $1,500/month · 3-month minimum"
          rows={2}
          required
        />
        <TextField
          label="Cancellations or pauses, and the reason for each"
          name="cancellationsDetail"
          placeholder="e.g. 1 pause, client had a family emergency"
          rows={2}
          required
        />
      </Section>

      {socials && (
      <Section number={2} title="Content and visibility">
        <div className="grid grid-cols-2 gap-4">
          <NumberField label="Feed posts published this week" name="contentPieces" />
          <NumberField label="Days you posted Stories (0–7)" name="storyDays" />
          <NumberField label="DMs or enquiries from social" name="dmsFromSocial" />
          <NumberField label="Follower change this week" name="followerChange" />
        </div>
        <TextField
          label="Best performing post this week"
          name="bestPost"
          placeholder="Link it, and say whether it was reach, saves, or enquiries"
          rows={2}
          required
        />
      </Section>
      )}

      {/* Section 3 · Operations and energy */}
      <Section number={socials ? 3 : 2} title="Operations and energy">
        <div className="grid grid-cols-2 gap-4">
          <NumberField label="Hours on client delivery" name="deliveryHours" />
          <NumberField label="Hours on admin, content and sales" name="adminHours" />
        </div>

        {/* Energy slider */}
        <div>
          <style>{`
            .pivot-slider::-webkit-slider-thumb { appearance: none; width: 14px; height: 14px; border-radius: 50%; background: #8C735A; cursor: pointer; }
            .pivot-slider::-moz-range-thumb { width: 14px; height: 14px; border-radius: 50%; background: #8C735A; cursor: pointer; border: none; }
          `}</style>
          <div className="flex items-center justify-between mb-3">
            <label className="block text-sm text-[#1A1917] leading-6">Energy score this week</label>
            <span className="text-2xl font-[300] tracking-wide text-[#C8B89A] tabular-nums w-6 text-right">
              {energy}
            </span>
          </div>
          <input
            type="range"
            name="energySlider"
            min={1}
            max={10}
            value={energy}
            onChange={(e) => setEnergy(Number(e.target.value))}
            className="pivot-slider w-full cursor-pointer"
            style={{
              appearance: "none",
              height: "1px",
              background: `linear-gradient(to right, #C8B89A ${(energy - 1) / 9 * 100}%, #EDEBE6 ${(energy - 1) / 9 * 100}%)`,
            }}
          />
          <div className="flex justify-between mt-2">
            <span className="text-[9px] text-[#b0a89e]">1 · Depleted</span>
            <span className="text-[9px] text-[#b0a89e]">10 · Energised</span>
          </div>
        </div>

        <TextField
          label="Biggest win last week"
          name="biggestWin"
          placeholder="Something you're proud of, big or small"
          required
        />
        <TextField
          label="Biggest block or friction point last week"
          name="biggestBlock"
          placeholder="What created the most friction?"
          required
        />
      </Section>

      {/* Section 4 · Roadmap and call */}
      <Section number={socials ? 4 : 3} title="Roadmap and call">
        <TextField
          label="Which tasks from last week's call did you finish?"
          name="tasksCompleted"
          placeholder="Done, partly done, not started, be honest"
          rows={3}
          required
        />
        <TextField
          label="If something didn't get done, what got in the way?"
          name="tasksNotDoneReason"
          placeholder="Time, clarity, priority, something came up…"
          rows={2}
          required
        />
        <TextField
          label="What's the one thing you most want to cover on Tuesday's call?"
          name="mainCallTopic"
          placeholder="The thing you'd be disappointed not to discuss"
          rows={2}
          required
        />
        <TextField
          label="Anything coming up this week we should know about?"
          name="upcomingHighlights"
          placeholder="Launch, hire, holiday, big client, deadline…"
          rows={2}
        />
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
