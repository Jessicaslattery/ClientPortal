import Link from "next/link";
import { requireAuth } from "@/lib/auth";
import { DeleteAccountForm } from "@/components/client/DeleteAccountForm";

export const metadata = { title: "Account and privacy · Pivot Co." };

export default async function AccountPage() {
  const session = await requireAuth("client");
  return (
    <div className="space-y-10 max-w-2xl">
      <div>
        <h1 className="text-4xl font-[200] text-[#1A1917]">Account and privacy</h1>
        <p className="mt-1.5 text-sm text-[#7a7268]">Signed in as {session.email}</p>
      </div>

      <section className="space-y-2">
        <h2 className="text-xs tracking-[0.2em] uppercase text-[#7a7268]">Help</h2>
        <p className="text-sm text-[#1A1917]">
          Questions or problems? Message Jess in the portal, or email <a className="underline" href="mailto:jess@pivotco.com.au">jess@pivotco.com.au</a>.
        </p>
        <p className="text-sm">
          <Link href="/privacy" className="underline text-[#8C735A]">Privacy Policy</Link>
          <span className="text-[#b0a89e]"> · </span>
          <Link href="/support" className="underline text-[#8C735A]">Support</Link>
        </p>
      </section>

      <section className="space-y-3 rounded-2xl border border-[#EDEBE6] p-6">
        <h2 className="text-xs tracking-[0.2em] uppercase text-[#9B2335]">Delete my account</h2>
        <p className="text-sm text-[#7a7268]">
          This permanently deletes your login and everything in your portal, including your goals, tasks, check-ins, messages and notes. It cannot be undone.
          Your coaching agreement and any invoices are not affected by deleting the app account. To pause or end your engagement, speak to Jess first.
        </p>
        <DeleteAccountForm />
      </section>
    </div>
  );
}
