import { DEFAULT_STEPS } from "@/lib/content";
import { requireAuth } from "@/lib/auth";
import { getContent, getLabelOverrides, INVITE_DEFAULTS, type ContentKey } from "@/lib/content";
import { saveContentAction } from "./actions";
import { FormWordingEditor } from "./FormWordingEditor";
import formStrings from "@/lib/formStrings.json";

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
  ];
  const c = await getContent(keys);
  const labels = await getLabelOverrides();
  for (const k of ["onboarding:steps:consulting", "onboarding:steps:social"] as const) {
    if (!c[k]) c[k] = DEFAULT_STEPS.join("\n");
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
        <h2 className="text-lg text-[#1A1917]">Form wording</h2>
        <p className="text-xs text-[#7a7268]">
          Change the wording of questions, section titles, hints and placeholders on the client onboarding and check-in forms. Only the wording changes. The answers are saved the same way.
        </p>
        <FormWordingEditor forms={formStrings as Record<string, string[]>} initial={labels} />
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
          {field("onboarding:steps:consulting", "Consulting clients", 8)}
          {field("onboarding:steps:social", "Social clients", 8)}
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
