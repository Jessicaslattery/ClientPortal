"use client";

import { useState, useTransition } from "react";
import { sendClientInviteAction, getClientInviteLinkAction } from "@/app/(founder)/clients/[id]/invite-actions";

type Result = { success?: string; error?: string; link?: string };

export function SendInviteButton({ clientProfileId }: { clientProfileId: string }) {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<Result | null>(null);
  const [copied, setCopied] = useState(false);

  function handleEmail() {
    startTransition(async () => {
      setCopied(false);
      setResult(await sendClientInviteAction(clientProfileId));
    });
  }

  function handleLink() {
    startTransition(async () => {
      setCopied(false);
      const r = await getClientInviteLinkAction(clientProfileId);
      setResult(r.link ? { success: "Set-password link ready (valid 7 days). Send it to your client yourself:", link: r.link } : { error: r.error });
    });
  }

  async function copy(link: string) {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      /* the link is selectable in the box below */
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <button
          onClick={handleEmail}
          disabled={isPending}
          className="flex-1 py-2 text-[10px] tracking-[0.1em] text-[#FAFAF8] bg-[#1A1917] rounded-2xl hover:bg-[#2C2520] transition-colors disabled:opacity-40"
        >
          {isPending ? "Working…" : "Email invite"}
        </button>
        <button
          onClick={handleLink}
          disabled={isPending}
          className="flex-1 py-2 text-[10px] tracking-[0.1em] text-[#1A1917] border border-[#1A1917]/30 rounded-2xl hover:border-[#1A1917] transition-colors disabled:opacity-40"
        >
          Get set-password link
        </button>
      </div>
      <p className="text-[10px] text-[#b0a89e]">Works for new clients and for anyone who needs to reset their password.</p>
      {result?.success && (
        <div className="flex items-start gap-2 text-xs text-[#2D6A4F]">
          <span className="w-1.5 h-1.5 mt-1 rounded-full bg-[#2D6A4F] shrink-0" />
          {result.success}
        </div>
      )}
      {result?.link && (
        <div className="flex gap-2">
          <input readOnly value={result.link} onFocus={(e) => e.currentTarget.select()} className="flex-1 min-w-0 px-2 py-1.5 text-[10px] border border-[#EDEBE6] rounded-lg bg-white" />
          <button type="button" onClick={() => copy(result.link!)} className="px-3 text-[10px] rounded-lg bg-[#1A1917] text-white">
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      )}
      {result?.error && <p className="text-[10px] text-[#9B2335]">{result.error}</p>}
    </div>
  );
}
