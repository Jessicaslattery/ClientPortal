"use client";

import { useState, useTransition } from "react";
import { runMondayImportAction, checkDatabaseAction, createReviewAccountAction } from "@/app/(founder)/clients/importActions";

export function MondayImportButton() {
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  return (
    <div className="rounded-2xl border border-[#EDEBE6] px-5 py-4 flex flex-wrap items-center gap-4">
      <div className="flex-1 min-w-[240px]">
        <p className="text-sm text-[#1A1917]">Import from monday</p>
        <p className="text-xs text-[#7a7268] mt-0.5">Adds Britt, Jeremy, Laura, Cara, Lillie and Hanga, and Emily&apos;s January posts and stories. Safe to press again. No emails are sent.</p>
        {msg && <p className="text-xs text-[#5a5248] mt-2">{msg}</p>}
      </div>
      <a
        href="/api/founder/backup"
        className="px-5 py-2.5 rounded-2xl border border-[#EDEBE6] text-[#1A1917] text-xs tracking-[0.12em]"
      >
        Download backup
      </a>
      <button
        disabled={pending}
        onClick={() => start(async () => setMsg((await checkDatabaseAction()).message))}
        className="px-5 py-2.5 rounded-2xl border border-[#EDEBE6] text-[#1A1917] text-xs tracking-[0.12em] disabled:opacity-50"
      >
        Check database
      </button>
      <button
        disabled={pending}
        onClick={() => start(async () => setMsg((await createReviewAccountAction()).message))}
        className="px-5 py-2.5 rounded-2xl border border-[#EDEBE6] text-[#1A1917] text-xs tracking-[0.12em] disabled:opacity-50"
      >
        App Store review login
      </button>
      <button
        disabled={pending}
        onClick={() => start(async () => setMsg((await runMondayImportAction()).message))}
        className="px-5 py-2.5 rounded-2xl bg-[#1A1917] text-[#FAFAF8] text-xs tracking-[0.12em] disabled:opacity-50"
      >
        {pending ? "Importing..." : "Run import"}
      </button>
    </div>
  );
}
