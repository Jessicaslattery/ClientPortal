"use client";

import { useState } from "react";
import { notifyCheckInAction } from "./actions";

export function NotifyButton({ clientProfileId }: { clientProfileId: string }) {
  const [state, setState] = useState<"idle" | "loading" | "sent">("idle");

  async function handleClick() {
    setState("loading");
    const result = await notifyCheckInAction(clientProfileId);
    setState(result.success ? "sent" : "idle");
  }

  if (state === "sent") {
    return (
      <span className="text-[10px] tracking-[0.08em] text-[#2D6A4F]">
        Sent ✓
      </span>
    );
  }

  return (
    <button
      onClick={handleClick}
      disabled={state === "loading"}
      className="px-3 py-1.5 rounded-xl bg-[#8C735A] text-white text-[10px] tracking-[0.08em] hover:bg-[#7a6249] transition-colors disabled:opacity-50"
    >
      {state === "loading" ? "Sending…" : "Notify"}
    </button>
  );
}
