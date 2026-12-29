"use client";

import { useActionState } from "react";
import { deleteMyAccountAction } from "@/app/(client)/account/actions";

export function DeleteAccountForm() {
  const [state, action, pending] = useActionState(deleteMyAccountAction, { error: "" });
  return (
    <form action={action} className="space-y-3">
      <label className="block text-xs text-[#7a7268]">Type DELETE to confirm</label>
      <input name="confirm" autoComplete="off" className="w-full rounded-xl border border-[#EDEBE6] px-4 py-3 text-sm focus:outline-none focus:border-[#9B2335]" />
      {state.error && <p className="text-xs text-[#9B2335]">{state.error}</p>}
      <button disabled={pending} className="px-5 py-3 rounded-2xl border border-[#9B2335]/40 text-[#9B2335] text-xs tracking-[0.12em] hover:bg-[#9B2335]/5 disabled:opacity-50">
        {pending ? "Deleting..." : "Delete my account"}
      </button>
    </form>
  );
}
