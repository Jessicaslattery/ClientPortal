"use client";

import { useState, useTransition } from "react";
import { setCheckInReviewedAction } from "./actions";

export function CompleteTick({ id, reviewed }: { id: string; reviewed: boolean }) {
  const [on, setOn] = useState(reviewed);
  const [, start] = useTransition();
  return (
    <button
      type="button"
      onClick={() => {
        const next = !on;
        setOn(next);
        start(async () => { await setCheckInReviewedAction(id, next); });
      }}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[10px] tracking-[0.08em] transition-colors ${on ? "bg-[#2D6A4F] border-[#2D6A4F] text-white" : "border-[#EDEBE6] text-[#7a7268] hover:border-[#2D6A4F] hover:text-[#2D6A4F]"}`}
      title={on ? "Move back to Submitted" : "Mark this check-in as complete"}
    >
      <span>{on ? "✓" : "○"}</span> {on ? "Completed" : "Complete"}
    </button>
  );
}
