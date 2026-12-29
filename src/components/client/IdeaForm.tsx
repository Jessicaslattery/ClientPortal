"use client";

import { useActionState, useEffect, useRef } from "react";
import { addIdeaAction } from "@/app/(client)/my-ideas/actions";

// Type an idea and press Enter: it is added to your log below and Jess sees it too.
export function IdeaForm({ kind, placeholder }: { kind: "post" | "story"; placeholder: string }) {
  const [state, action, pending] = useActionState(addIdeaAction, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state.ok) ref.current?.reset(); }, [state]);
  return (
    <form ref={ref} action={action} className="space-y-2">
      <input type="hidden" name="kind" value={kind} />
      <textarea
        name="text"
        rows={2}
        disabled={pending}
        placeholder={placeholder}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            if (e.currentTarget.value.trim()) ref.current?.requestSubmit();
          }
        }}
        className="w-full rounded-xl border border-[#EDEBE6] bg-white px-4 py-3 text-sm text-[#1A1917] focus:outline-none focus:border-[#C8B89A] resize-none disabled:opacity-60"
      />
      <input
        name="inspo"
        disabled={pending}
        placeholder="Inspo (optional): paste a link to a reel or post you love"
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.nativeEvent.isComposing) {
            e.preventDefault();
            const text = ref.current?.elements.namedItem("text") as HTMLTextAreaElement | null;
            if (text?.value.trim()) ref.current?.requestSubmit();
            else text?.focus();
          }
        }}
        className="w-full rounded-xl border border-[#EDEBE6] bg-white px-4 py-2.5 text-sm text-[#1A1917] focus:outline-none focus:border-[#C8B89A] disabled:opacity-60"
      />
      {state.error ? <p className="text-xs text-[#9B2335]">{state.error}</p> : <p className="text-[10px] text-[#b0a89e]">Press Enter to add it to your list. Jess sees it too.</p>}
    </form>
  );
}
