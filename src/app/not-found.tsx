import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-white">
      <div className="max-w-md space-y-4 text-center">
        <h1 className="text-2xl font-[300] text-[#1A1917]">We could not find that page</h1>
        <Link href="/" className="inline-block px-5 py-2.5 rounded-xl bg-[#1A1917] text-[#FAFAF8] text-xs tracking-[0.12em]">Go home</Link>
      </div>
    </div>
  );
}
