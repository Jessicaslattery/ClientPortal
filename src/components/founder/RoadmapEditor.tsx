"use client";

import { useActionState } from "react";
import { saveRoadmapAction } from "@/app/(founder)/clients/[id]/roadmap/actions";

type Week = { week: number; acquireFocus?: string; retainFocus?: string; scaleFocus?: string; focus?: string; priority: string; milestone: string };


export function RoadmapEditor({
  clientProfileId,
  roadmapId,
  defaultTitle,
  defaultStartDate,
  defaultPhase1,
  defaultPhase2,
  defaultPhase3,
  weeks,
}: {
  clientProfileId: string;
  roadmapId: string | null;
  defaultTitle: string;
  defaultStartDate: string;
  defaultPhase1: string;
  defaultPhase2: string;
  defaultPhase3: string;
  weeks: Week[];
}) {
  const [state, formAction, pending] = useActionState(saveRoadmapAction, {});

  const phases = [
    { label: "Phase 1: Month 1", weeks: weeks.slice(0, 4), defaultFocus: defaultPhase1, name: "phase1Focus" },
    { label: "Phase 2: Month 2", weeks: weeks.slice(4, 8), defaultFocus: defaultPhase2, name: "phase2Focus" },
    { label: "Phase 3: Month 3", weeks: weeks.slice(8, 12), defaultFocus: defaultPhase3, name: "phase3Focus" },
  ];

  return (
    <form action={formAction} className="space-y-8">
      <input type="hidden" name="clientProfileId" value={clientProfileId} />
      {roadmapId && <input type="hidden" name="roadmapId" value={roadmapId} />}

      {/* Header fields */}
      <div className="rounded-3xl border border-[#EDEBE6] bg-[#FFFFFF] p-6 space-y-4"
        style={{ boxShadow: "0 1px 3px rgba(92,71,48,0.08)" }}
      >
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-[10px] tracking-[0.12em] text-[#b0a89e] mb-1.5 block">Roadmap title</label>
            <input
              name="title"
              defaultValue={defaultTitle}
              className="w-full rounded-2xl border border-[#EDEBE6] bg-[#F5F2ED] px-4 py-2.5 text-sm text-[#1A1917] focus:outline-none focus:border-[#C8B89A]"
            />
          </div>
          <div>
            <label className="text-[10px] tracking-[0.12em] text-[#b0a89e] mb-1.5 block">Start date</label>
            <input
              name="startDate"
              type="date"
              defaultValue={defaultStartDate}
              className="w-full rounded-2xl border border-[#EDEBE6] bg-[#F5F2ED] px-4 py-2.5 text-sm text-[#1A1917] focus:outline-none focus:border-[#C8B89A]"
            />
          </div>
        </div>
      </div>

      {/* Phases */}
      {phases.map((phase, pi) => (
        <div key={pi} className="space-y-3">
          <div className="flex items-center gap-4">
            <h2 className="text-[10px] tracking-[0.2em] text-[#b0a89e]">{phase.label}</h2>
          </div>

          {/* Monthly goal */}
          <div className="rounded-3xl border border-[#EDEBE6] bg-[#FFFFFF] p-6"
            style={{ boxShadow: "0 1px 3px rgba(92,71,48,0.08)" }}
          >
            <label className="text-[10px] tracking-[0.12em] text-[#b0a89e] mb-1.5 block uppercase">Monthly goal</label>
            <textarea
              name={phase.name}
              defaultValue={phase.defaultFocus ?? ""}
              rows={2}
              placeholder="What's the overarching goal for this month?"
              className="w-full rounded-xl border border-[#EDEBE6] bg-[#F5F2ED] px-3 py-2 text-sm text-[#1A1917] placeholder:text-[#b0a89e] focus:outline-none focus:border-[#C8B89A] resize-none"
            />
          </div>

          <div className="rounded-3xl border border-[#EDEBE6] bg-[#FFFFFF] divide-y divide-[#EDEBE6]"
            style={{ boxShadow: "0 1px 3px rgba(92,71,48,0.08)" }}
          >
            {phase.weeks.map((w) => (
              <div key={w.week} className="px-6 py-5">
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-[10px] tracking-[0.15em] text-[#b0a89e]">Week</span>
                  <span className="text-xl font-[300] text-[#C8B89A]">{w.week}</span>
                </div>
                <div className="grid grid-cols-3 gap-4 mb-4">
                  {[
                    { key: "acquire", label: "Acquire", placeholder: "Attract & convert new leads", value: w.acquireFocus ?? "" },
                    { key: "retain", label: "Retain", placeholder: "Deepen existing relationships", value: w.retainFocus ?? "" },
                    { key: "scale", label: "Scale", placeholder: "Systems, leverage & growth", value: w.scaleFocus ?? "" },
                  ].map(({ key, label, placeholder, value }) => (
                    <div key={key}>
                      <label className="text-[10px] tracking-[0.1em] text-[#b0a89e] mb-1 block">{label}</label>
                      <textarea
                        name={`week_${w.week}_${key}`}
                        defaultValue={value}
                        rows={2}
                        placeholder={placeholder}
                        className="w-full rounded-xl border border-[#EDEBE6] bg-[#F5F2ED] px-3 py-2 text-xs text-[#1A1917] placeholder:text-[#b0a89e] focus:outline-none focus:border-[#C8B89A] resize-none"
                      />
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] tracking-[0.1em] text-[#b0a89e] mb-1 block">Top priority</label>
                    <textarea
                      name={`week_${w.week}_priority`}
                      defaultValue={w.priority}
                      rows={2}
                      placeholder="The #1 action item"
                      className="w-full rounded-xl border border-[#EDEBE6] bg-[#F5F2ED] px-3 py-2 text-xs text-[#1A1917] placeholder:text-[#b0a89e] focus:outline-none focus:border-[#C8B89A] resize-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] tracking-[0.1em] text-[#b0a89e] mb-1 block">Milestone</label>
                    <textarea
                      name={`week_${w.week}_milestone`}
                      defaultValue={w.milestone}
                      rows={2}
                      placeholder="What does done look like?"
                      className="w-full rounded-xl border border-[#EDEBE6] bg-[#F5F2ED] px-3 py-2 text-xs text-[#1A1917] placeholder:text-[#b0a89e] focus:outline-none focus:border-[#C8B89A] resize-none"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      {state.error && <p className="text-xs text-[#9B2335]">{state.error}</p>}
      {state.success && <p className="text-xs text-[#2D6A4F]">Roadmap saved.</p>}

      <button
        type="submit"
        disabled={pending}
        className="px-6 py-3 rounded-2xl bg-[#1A1917] text-[#FAFAF8] text-xs tracking-[0.15em] hover:bg-[#2C2520] transition-colors disabled:opacity-50"
      >
        {pending ? "Saving…" : "Save roadmap"}
      </button>
    </form>
  );
}
