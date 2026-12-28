"use client";

export default function ClientError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="max-w-xl rounded-2xl border border-[#EDEBE6] p-8 space-y-4">
      <h1 className="text-2xl font-[300] text-[#1A1917]">This page could not load</h1>
      <p className="text-sm text-[#7a7268]">Sorry about that. Try again, and if it keeps happening, take a screenshot of this box and send it to Claude.</p>
      <div className="rounded-xl bg-[#F5F2ED] px-4 py-3 text-xs text-[#7a7268] break-words">
        <p>Page: {typeof window !== "undefined" ? window.location.pathname : ""}</p>
        {error.digest && <p>Code: {error.digest}</p>}
        {error.message && <p>Detail: {error.message.slice(0, 300)}</p>}
      </div>
      <button onClick={reset} className="px-5 py-2.5 rounded-xl bg-[#1A1917] text-[#FAFAF8] text-xs tracking-[0.12em]">Try again</button>
    </div>
  );
}
