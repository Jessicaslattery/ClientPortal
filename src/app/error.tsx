"use client";

export default function RootError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-white">
      <div className="max-w-md space-y-4 text-center">
        <h1 className="text-2xl font-[300] text-[#1A1917]">Something went wrong</h1>
        <p className="text-sm text-[#7a7268]">Sorry about that. Try again, and if it keeps happening let Jess know.{error.digest ? ` (Code ${error.digest})` : ""}</p>
        <button onClick={reset} className="px-5 py-2.5 rounded-xl bg-[#1A1917] text-[#FAFAF8] text-xs tracking-[0.12em]">Try again</button>
      </div>
    </div>
  );
}
