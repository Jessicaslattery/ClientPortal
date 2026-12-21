"use client";

import { useState, useTransition } from "react";
import { sendClientInviteAction } from "@/app/(founder)/clients/[id]/invite-actions";

export function SendInviteButton({ clientProfileId }: { clientProfileId: string }) {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<{ success?: string; error?: string; link?: string } | null>(null);

  function handleSend() {
    startTransition(async () => {
      const res = await sendClientInviteAction(clientProfileId);
      setResult(res);
    });
  }

  if (result?.success) {
    return (
      <div className="space-y-2">
        <div className="flex items-start gap-2 text-xs text-[#2D6A4F]">
          <span className="w-1.5 h-1.5 mt-1 rounded-full bg-[#2D6A4F] shrink-0" />
          {result.success}
        </div>
        {result.link && (
          <div className="flex gap-2">
            <input readOnly value={result.link} onFocus={(e) => e.currentTarget.select()} className="flex-1 min-w-0 px-2 py-1.5 text-[10px] border border-[#EDEBE6] rounded-lg bg-white" />
            <button type="button" onClick={() => navigator.clipboard?.writeText(result.link!)} className="px-3 text-[10px] rounded-lg bg-[#1A1917] text-white">Copy</button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <button
        onClick={handleSend}
        disabled={isPending}
        className="w-full py-2 text-[10px] tracking-[0.1em] text-[#FAFAF8] bg-[#1A1917] rounded-2xl hover:bg-[#2C2520] transition-colors disabled:opacity-40"
      >
        {isPending ? "Sending…" : "Send portal invite"}
      </button>
      {result?.error && (
        <p className="text-[10px] text-[#9B2335]">{result.error}</p>
      )}
    </div>
  );
}
