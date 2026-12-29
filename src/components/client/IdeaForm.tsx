"use client";

import { useActionState, useEffect, useRef } from "react";
import { addIdeaAction } from "@/app/(client)/my-ideas/actions";

export function IdeaForm({ kind, placeholder }: { kind: "post" | "story"; placeholder: string }) {
  const [state, action, pending] = useActionState(addIdeaAction, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state.ok) ref.current?.reset(); }, [state]);
  return (
    <form ref={ref} action={action} className="space-y-3">
      <input type="hidden" name="kind" value={kind} />
      <textarea name="text" rows={3} placeholder={placeholder} className="w-full rounded-xl border border-[#EDEBE6] bg-white px-4 py-3 text-sm text-[#1A1917] focus:outline-none focus:border-[#C8B89A] resize-none" />
      {state.error && <p className="text-xs text-[#9B2335]">{state.error}</p>}
      {state.ok && <p className="text-xs text-[#2D6A4F]">Sent to Jess.</p>}
      <button disabled={pending} className="px-5 py-2.5 rounded-full bg-[#1A1917] text-[#FAFAF8] text-[10px] tracking-[0.12em] uppercase disabled:opacity-50">
        {pending ? "Sending..." : "Send idea"}
      </button>
    </form>
  );
}
