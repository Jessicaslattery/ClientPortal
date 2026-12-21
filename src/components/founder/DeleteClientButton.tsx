"use client";

import { deleteClientAction } from "@/app/(founder)/clients/[id]/delete-actions";
import { cancelClientAction } from "@/app/(founder)/clients/[id]/delete-actions";
import { useTransition } from "react";

export function DeleteClientButton({ clientProfileId, clientName }: { clientProfileId: string; clientName: string }) {
  const [pending, startTransition] = useTransition();

  function handleClick() {
    if (!confirm(`Permanently delete ${clientName} and all their data? This cannot be undone.`)) return;
    startTransition(() => deleteClientAction(clientProfileId));
  }

  return (
    <button
      onClick={handleClick}
      disabled={pending}
      className="px-4 py-2 rounded-xl border border-red-200 text-red-500 text-[10px] tracking-[0.12em] hover:border-red-400 hover:bg-red-50 transition-colors disabled:opacity-50"
    >
      {pending ? "Deleting…" : "Delete client"}
    </button>
  );
}

export function CancelClientButton({ clientProfileId, clientName, isActive }: { clientProfileId: string; clientName: string; isActive: boolean }) {
  const [pending, startTransition] = useTransition();

  function handleClick() {
    const action = isActive ? "cancel" : "reactivate";
    if (isActive && !confirm(`Mark ${clientName} as cancelled? Their data is kept but they'll be marked inactive.`)) return;
    startTransition(() => cancelClientAction(clientProfileId, isActive));
  }

  return (
    <button
      onClick={handleClick}
      disabled={pending}
      className={`px-4 py-2 rounded-xl border text-[10px] tracking-[0.12em] transition-colors disabled:opacity-50 ${
        isActive
          ? "border-orange-200 text-orange-600 hover:border-orange-400 hover:bg-orange-50"
          : "border-green-200 text-green-600 hover:border-green-400 hover:bg-green-50"
      }`}
    >
      {pending ? "Saving…" : isActive ? "Cancel client" : "Reactivate"}
    </button>
  );
}
