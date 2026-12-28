import { DEFAULT_STEPS, SOCIAL_DEFAULT_STEPS, getPackages } from "@/lib/content";
import { PackagesEditor } from "./PackagesEditor";
import { requireAuth } from "@/lib/auth";
import { getContent, INVITE_DEFAULTS, type ContentKey } from "@/lib/content";
import { saveContentAction } from "./actions";

export const dynamic = "force-dynamic";

const inputCls =
  "w-full px-3 py-2.5 text-sm border border-[#EDEBE6] rounded-lg bg-transparent text-[#1A1917] focus:outline-none focus:border-[#8C735A]";

export default async function SettingsPage() {
  await requireAuth("founder");
  const keys: ContentKey[] = [
    "email:invite:subject",
    "email:invite:body",
    "email:invite:after",
    "email:invite:signoff",
    "legal:privacy",
    "legal:terms-consulting",
    "legal:terms-social",
    "onboarding:steps:consulting",
    "onboarding:steps:social",
    "onboarding:welcomeVideoUrl",
    "onboarding:walkthroughUrl",
    "onboarding:welcomeVideoUrl:consulting",
    "onboarding:welcomeVideoUrl:social",
    "onboarding:walkthroughUrl:consulting",
    "onboarding:walkthroughUrl:social",
    "onboarding:bookingUrl",
  ];
  const c = await getContent(keys);
  const packages = await getPackages();
  for (const k of ["onboarding:steps:consulting", "onboarding:steps:social"] as const) {
    if (!c[k]) c[k] = (k.endsWith("social") ? SOCIAL_DEFAULT_STEPS : DEFAULT_STEPS).join("\n");
  }

  const field = (key: ContentKey, label: string, rows: number, hint?: string) => (
    <div key={key}>
      <label className="block text-[10px] tracking-[0.18em] uppercase text-[#7a7268] mb-1.5">{label}</label>
      {rows === 1 ? (
        <input name={key} defaultValue={c[key] ?? ""} className={inputCls} />
      ) : (
        <textarea name={key} defaultValue={c[key] ?? ""} rows={rows} className={inputCls} />
      )}
      {hint && <p className="text-xs text-[#7a7268] mt-1">{hint}</p>}
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto space-y-10 pb-16">
      <div>
        <h1 className="text-4xl font-[300] tracking-tight text-[#1A1917]">Settings</h1>
        <p className="mt-1.5 text-sm text-[#7a7268]">Edit wording used across the portal. Clear a box and save to go back to the built-in version.</p>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg text-[#1A1917]">System status</h2>
        <p className="text-xs text-[#7a7268]">Whether the keys the app needs are set in Vercel. Only yes or no is shown, never the values.</p>
        <ul className="divide-y divide-[#EDEBE6] border border-[#EDEBE6] rounded-xl">
          {[
            ["SESSION_SECRET", "Keeps logins secure. Must be set.", !!process.env.SESSION_SECRET],
            ["APP_URL", "Your portal web address, used in emails and links.", !!process.env.APP_URL],
            ["RESEND_API_KEY", "Sends emails (invites, message and task alerts).", !!process.env.RESEND_API_KEY],
            ["CRON_SECRET", "Lets the daily job run (reminders, scheduled messages, Instagram sync).", !!process.env.CRON_SECRET],
            ["META_APP_ID and META_APP_SECRET", "Instagram connection.", !!process.env.META_APP_ID && !!process.env.META_APP_SECRET],
          ].map(([name, why, ok]) => (
            <li key={name as string} className="flex items-start justify-between gap-4 p-3">
              <div>
                <p className="text-sm text-[#1A1917]">{name as string}</p>
                <p className="text-xs text-[#7a7268]">{why as string}</p>
              </div>
              <span className={`text-xs shrink-0 ${ok ? "text-[#2D6A4F]" : "text-[#9B2335]"}`}>{ok ? "Set" : "Missing"}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg text-[#1A1917]">Packages</h2>
        <p className="text-xs text-[#7a7268]">
          The package names you can pick when creating or editing a client. Renaming one here does not change clients who already have it. Choose what each package gives the client: the full portal or the socials-only portal. For a full portal, tick "Includes socials" for a Consulting + Socials package, or leave it unticked for consulting only, which starts a new client with the Social Strategy section switched off. You can still switch sections on and off for each client.
        </p>
        <PackagesEditor initial={packages} />
      </section>

      <section className="space-y-2">
        <h2 className="text-lg text-[#1A1917]">Forms</h2>
        <p className="text-sm text-[#7a7268]">Question wording now lives in its own section. <a href="/forms" className="underline text-[#8C735A]">Open Forms</a></p>
      </section>

      <form action={saveContentAction} className="space-y-10">
        <section className="space-y-4">
          <h2 className="text-lg text-[#1A1917]">Welcome email (sent when you invite a client)</h2>
          {field("email:invite:subject", "Subject", 1)}
          {field("email:invite:body", "Opening", 5, "Use {firstName} to insert their first name. Blank line = new paragraph.")}
          {field("email:invite:after", "After the button", 6)}
          {field("email:invite:signoff", "Sign-off line", 1)}
          <p className="text-xs text-[#7a7268]">Built-in subject: {INVITE_DEFAULTS["email:invite:subject"]}</p>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg text-[#1A1917]">Onboarding checklist wording</h2>
          <p className="text-xs text-[#7a7268]">
            One step per line, in order. The 8 steps stay in this order because automations tick them off by number, so edit the wording only. Blank lines keep the built-in wording.
          </p>
          {field("onboarding:welcomeVideoUrl:consulting", "Welcome video: Consulting Partnership clients", 1, "Paste a YouTube, Loom or Vimeo link, or a direct .mp4 link. A client's own link on their profile overrides this.")}
          {field("onboarding:walkthroughUrl:consulting", "App walkthrough: Consulting Partnership clients", 1)}
          {field("onboarding:welcomeVideoUrl:social", "Welcome video: Social Strategy clients", 1)}
          {field("onboarding:walkthroughUrl:social", "App walkthrough: Social Strategy clients", 1)}
          {field("onboarding:welcomeVideoUrl", "Fallback welcome video (used if a package one above is blank)", 1)}
          {field("onboarding:walkthroughUrl", "Fallback app walkthrough (used if a package one above is blank)", 1)}
          {field("onboarding:bookingUrl", "Calendar link for booking the first call", 1, "Leave blank to use the built-in link.")}
          {field("onboarding:steps:consulting", "Consulting clients (5 steps, one per line)", 5)}
          {field("onboarding:steps:social", "Social clients (6 steps, one per line)", 6)}
          <p className="text-xs text-[#7a7268]">Built-in: {DEFAULT_STEPS.join(" / ")}</p>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg text-[#1A1917]">Legal pages</h2>
          <p className="text-xs text-[#7a7268]">
            Leave blank to keep the built-in text. To replace a page, paste your full text. Use a line starting with ## for headings, - for bullet points, and a blank line between paragraphs.
          </p>
          {field("legal:privacy", "Privacy Policy (replacement text)", 12)}
          {field("legal:terms-consulting", "Consulting Terms & Conditions (replacement text)", 12)}
          {field("legal:terms-social", "Social Terms & Conditions (replacement text)", 12)}
        </section>

        <button type="submit" className="px-6 py-3 rounded-2xl bg-[#1A1917] text-[#FAFAF8] text-xs tracking-[0.12em] hover:bg-[#2C2520] transition-colors">
          Save changes
        </button>
      </form>
    </div>
  );
}
