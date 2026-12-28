"use client";

import { useActionState, useRef, useEffect, useState, useTransition } from "react";
import { addGoalProgressNoteAction, editGoalAction, deleteGoalAction, addGoalAction } from "@/app/(client)/goals/actions";

// ── Progress note form ──────────────────────────────────────────────────────

export function GoalUpdateForm({
  goalId,
  currentProgress,
  tracked = false,
  unit = null,
  currentValue = null,
}: {
  goalId: string;
  currentProgress: number;
  tracked?: boolean;
  unit?: string | null;
  currentValue?: number | null;
}) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(addGoalProgressNoteAction, {});
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
      setOpen(false);
    }
  }, [state.success]);

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="mt-4 text-[10px] tracking-[0.1em] uppercase text-[#C8B89A] hover:text-[#1A1917] transition-colors"
      >
        + Add update
      </button>
    );
  }

  return (
    <form ref={formRef} action={formAction} className="mt-4 space-y-3 border-t border-[#EDEBE6] pt-4">
      <input type="hidden" name="goalId" value={goalId} />

      {tracked ? (
        <div className="flex items-center gap-3">
          <label className="text-[10px] tracking-[0.1em] uppercase text-[#b0a89e] w-20 shrink-0">Where are you now?</label>
          <div className="flex items-center gap-2">
            {unit && ["$", "A$", "£", "€"].includes(unit) && <span className="text-sm text-[#7a7268]">{unit}</span>}
            <input
              name="currentValue"
              type="number"
              step="any"
              required
              defaultValue={currentValue ?? ""}
              className="w-32 rounded-xl border border-[#EDEBE6] bg-[#FAFAF8] px-3 py-2 text-sm text-[#1A1917] focus:outline-none focus:border-[#C8B89A]/60"
            />
            {unit && !["$", "A$", "£", "€"].includes(unit) && <span className="text-sm text-[#7a7268]">{unit}</span>}
          </div>
          <span className="text-xs text-[#b0a89e]">The percentage updates for you.</span>
        </div>
      ) : (
      <div className="flex items-center gap-3">
        <label className="text-[10px] tracking-[0.1em] uppercase text-[#b0a89e] w-20 shrink-0">Progress</label>
        <input
          name="progress"
          type="range"
          min={0}
          max={100}
          defaultValue={currentProgress}
          className="flex-1 accent-[#C8B89A] h-1"
        />
        <span className="text-xs text-[#b0a89e] w-8 text-right tabular-nums">{currentProgress}%</span>
      </div>
      )}

      <div>
        <label className="text-[10px] tracking-[0.1em] uppercase text-[#b0a89e] block mb-1.5">Note</label>
        <textarea
          name="note"
          required
          placeholder="What progress have you made? What's changed?"
          rows={2}
          className="w-full rounded-xl border border-[#EDEBE6] bg-[#FAFAF8] px-3 py-2 text-sm text-[#1A1917] placeholder:text-[#b0a89e] focus:outline-none focus:border-[#C8B89A]/60 resize-none leading-5"
        />
      </div>

      {state.error && <p className="text-xs text-[#9B2335]">{state.error}</p>}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="text-[10px] tracking-[0.1em] uppercase text-[#FAFAF8] bg-[#1A1917] hover:bg-[#2C2520] px-4 py-1.5 rounded-xl transition-colors disabled:opacity-40"
        >
          {pending ? "Saving…" : "Save update"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-[10px] tracking-[0.1em] uppercase text-[#b0a89e] hover:text-[#1A1917] transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

// ── Full goal edit form ─────────────────────────────────────────────────────

export function GoalEditForm({
  goal,
  onCancel,
}: {
  goal: { id: string; title: string; description?: string | null; targetNote?: string | null; progressPercent: number; unit?: string | null; startValue?: number | null; currentValue?: number | null; targetValue?: number | null };
  onCancel: () => void;
}) {
  const [state, formAction, pending] = useActionState(editGoalAction, {});
  const [, startTransition] = useTransition();

  useEffect(() => {
    if (state.success) onCancel();
  }, [state.success]);

  return (
    <form action={formAction} className="space-y-3 pt-2">
      <input type="hidden" name="goalId" value={goal.id} />

      <div>
        <label className="text-[10px] tracking-[0.1em] uppercase text-[#b0a89e] block mb-1">Goal</label>
        <input
          name="title"
          required
          defaultValue={goal.title}
          className="w-full rounded-xl border border-[#EDEBE6] bg-[#FAFAF8] px-3 py-2 text-sm text-[#1A1917] focus:outline-none focus:border-[#C8B89A]/60"
        />
      </div>

      <div>
        <label className="text-[10px] tracking-[0.1em] uppercase text-[#b0a89e] block mb-1">Description</label>
        <input
          name="description"
          defaultValue={goal.description ?? ""}
          placeholder="Optional detail…"
          className="w-full rounded-xl border border-[#EDEBE6] bg-[#FAFAF8] px-3 py-2 text-sm text-[#1A1917] placeholder:text-[#b0a89e] focus:outline-none focus:border-[#C8B89A]/60"
        />
      </div>

      <div>
        <label className="text-[10px] tracking-[0.1em] uppercase text-[#b0a89e] block mb-1">Success looks like</label>
        <input
          name="targetNote"
          defaultValue={goal.targetNote ?? ""}
          placeholder="What does achieving this goal look like?"
          className="w-full rounded-xl border border-[#EDEBE6] bg-[#FAFAF8] px-3 py-2 text-sm text-[#1A1917] placeholder:text-[#b0a89e] focus:outline-none focus:border-[#C8B89A]/60"
        />
      </div>


      <div className="rounded-xl border border-[#EDEBE6] p-3 space-y-2">
        <p className="text-[10px] tracking-[0.1em] uppercase text-[#b0a89e]">Track with a number (optional)</p>
        <p className="text-[11px] text-[#b0a89e]">For example a $2,000 week: starting number 0, target 2000. Your percentage then works itself out.</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <input name="unit" defaultValue={goal.unit ?? ""} placeholder="Unit ($, clients)" className="rounded-xl border border-[#EDEBE6] bg-[#FAFAF8] px-3 py-2 text-sm" />
          <input name="startValue" type="number" step="any" defaultValue={goal.startValue ?? ""} placeholder="Starting number" className="rounded-xl border border-[#EDEBE6] bg-[#FAFAF8] px-3 py-2 text-sm" />
          <input name="currentValue" type="number" step="any" defaultValue={goal.currentValue ?? ""} placeholder="Where you are now" className="rounded-xl border border-[#EDEBE6] bg-[#FAFAF8] px-3 py-2 text-sm" />
          <input name="targetValue" type="number" step="any" defaultValue={goal.targetValue ?? ""} placeholder="Target number" className="rounded-xl border border-[#EDEBE6] bg-[#FAFAF8] px-3 py-2 text-sm" />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <label className="text-[10px] tracking-[0.1em] uppercase text-[#b0a89e] w-20 shrink-0">Progress</label>
        <input
          name="progress"
          type="number"
          min={0}
          max={100}
          defaultValue={goal.progressPercent}
          className="w-20 rounded-xl border border-[#EDEBE6] bg-[#FAFAF8] px-3 py-2 text-sm text-[#1A1917] focus:outline-none focus:border-[#C8B89A]/60 text-center"
        />
        <span className="text-xs text-[#b0a89e]">%</span>
      </div>

      {state.error && <p className="text-xs text-[#9B2335]">{state.error}</p>}

      <div className="flex items-center gap-3 pt-1">
        <button
          type="submit"
          disabled={pending}
          className="text-[10px] tracking-[0.1em] uppercase text-[#FAFAF8] bg-[#1A1917] hover:bg-[#2C2520] px-4 py-1.5 rounded-xl transition-colors disabled:opacity-40"
        >
          {pending ? "Saving…" : "Save"}
        </button>
        <button type="button" onClick={onCancel} className="text-[10px] tracking-[0.1em] uppercase text-[#b0a89e] hover:text-[#1A1917] transition-colors">
          Cancel
        </button>
      </div>
    </form>
  );
}

// ── Delete button ───────────────────────────────────────────────────────────

export function GoalDeleteButton({ goalId }: { goalId: string }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();

  if (confirming) {
    return (
      <div className="flex items-center gap-2">
        <span className="text-[10px] text-[#9B2335]">Remove this goal?</span>
        <button
          onClick={() => startTransition(() => deleteGoalAction(goalId))}
          disabled={pending}
          className="text-[10px] tracking-[0.08em] uppercase text-[#9B2335] hover:opacity-70 disabled:opacity-40"
        >
          {pending ? "Removing…" : "Yes, remove"}
        </button>
        <button
          onClick={() => setConfirming(false)}
          className="text-[10px] tracking-[0.08em] uppercase text-[#b0a89e] hover:text-[#1A1917]"
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      className="text-[10px] tracking-[0.08em] uppercase text-[#b0a89e] hover:text-[#9B2335] transition-colors"
    >
      Remove
    </button>
  );
}

// ── Add goal form ───────────────────────────────────────────────────────────

export function AddGoalForm() {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(addGoalAction, {});
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) { formRef.current?.reset(); setOpen(false); }
  }, [state.success]);

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="w-full rounded-2xl border border-dashed border-[#C8B89A]/40 px-6 py-5 text-xs tracking-[0.1em] uppercase text-[#C8B89A] hover:border-[#C8B89A] hover:bg-[#C8B89A]/4 transition-all"
      >
        + Add a goal
      </button>
    );
  }

  return (
    <form ref={formRef} action={formAction} className="rounded-2xl border border-[#EDEBE6] bg-[#FFFFFF] p-6 space-y-4">
      <p className="text-[10px] tracking-[0.15em] uppercase text-[#b0a89e]">New goal</p>

      <div>
        <label className="text-[10px] tracking-[0.1em] uppercase text-[#b0a89e] block mb-1">Goal title</label>
        <input
          name="title"
          required
          placeholder="What do you want to achieve?"
          className="w-full rounded-xl border border-[#EDEBE6] bg-[#FAFAF8] px-3 py-2 text-sm text-[#1A1917] placeholder:text-[#b0a89e] focus:outline-none focus:border-[#C8B89A]/60"
        />
      </div>

      <div>
        <label className="text-[10px] tracking-[0.1em] uppercase text-[#b0a89e] block mb-1">Success looks like</label>
        <input
          name="targetNote"
          placeholder="What does achieving this look like?"
          className="w-full rounded-xl border border-[#EDEBE6] bg-[#FAFAF8] px-3 py-2 text-sm text-[#1A1917] placeholder:text-[#b0a89e] focus:outline-none focus:border-[#C8B89A]/60"
        />
      </div>


      <div className="rounded-xl border border-[#EDEBE6] p-3 space-y-2">
        <p className="text-[10px] tracking-[0.1em] uppercase text-[#b0a89e]">Track with a number (optional)</p>
        <p className="text-[11px] text-[#b0a89e]">For example a $2,000 week: starting number 0, target 2000. Your percentage then works itself out.</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <input name="unit" placeholder="Unit ($, clients)" className="rounded-xl border border-[#EDEBE6] bg-[#FAFAF8] px-3 py-2 text-sm" />
          <input name="startValue" type="number" step="any" placeholder="Starting number" className="rounded-xl border border-[#EDEBE6] bg-[#FAFAF8] px-3 py-2 text-sm" />
          <input name="currentValue" type="number" step="any" placeholder="Where you are now (optional)" className="rounded-xl border border-[#EDEBE6] bg-[#FAFAF8] px-3 py-2 text-sm" />
          <input name="targetValue" type="number" step="any" placeholder="Target number" className="rounded-xl border border-[#EDEBE6] bg-[#FAFAF8] px-3 py-2 text-sm" />
        </div>
      </div>

      {state.error && <p className="text-xs text-[#9B2335]">{state.error}</p>}

      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className="text-[10px] tracking-[0.1em] uppercase text-[#FAFAF8] bg-[#1A1917] hover:bg-[#2C2520] px-4 py-1.5 rounded-xl transition-colors disabled:opacity-40">
          {pending ? "Adding…" : "Add goal"}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="text-[10px] tracking-[0.1em] uppercase text-[#b0a89e] hover:text-[#1A1917] transition-colors">
          Cancel
        </button>
      </div>
    </form>
  );
}

