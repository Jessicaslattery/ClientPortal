"use client";

import { useTransition } from "react";
import { deleteAccountAction } from "./actions";

export function DeleteAccountButton({ userId, label }: { userId: string; label: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      disabled={pending}
      onClick={() => {
        if (!confirm(`Permanently delete ${label} and all their data? This cannot be undone.`)) return;
        start(() => deleteAccountAction(userId));
      }}
      className="px-3 py-1.5 rounded-lg border border-red-200 text-red-500 text-[10px] tracking-[0.12em] hover:border-red-400 hover:bg-red-50 transition-colors disabled:opacity-50"
    >
      {pending ? "Deleting…" : "Delete"}
    </button>
  );
}
