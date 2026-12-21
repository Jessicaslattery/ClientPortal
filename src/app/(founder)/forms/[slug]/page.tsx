import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAuth } from "@/lib/auth";
import { getLabelOverrides, getIntakeExtraQuestions } from "@/lib/content";
import forms from "@/lib/formStructure.json";
import { FormEditor } from "./FormEditor";
import { ExtraQuestionsEditor } from "./ExtraQuestionsEditor";

export const dynamic = "force-dynamic";

export default async function FormPage({ params }: { params: Promise<{ slug: string }> }) {
  await requireAuth("founder");
  const { slug } = await params;
  const form = forms.find((f) => f.slug === slug);
  if (!form) notFound();
  const labels = await getLabelOverrides();
  const extra = slug === "first-intake" ? await getIntakeExtraQuestions() : null;
  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-24">
      <div>
        <Link href="/forms" className="text-xs text-[#7a7268] hover:text-[#1A1917]">← All forms</Link>
        <h1 className="mt-2 text-3xl font-[300] tracking-tight text-[#1A1917]">{form.name}</h1>
        <p className="mt-1 text-sm text-[#7a7268]">{form.desc}</p>
      </div>
      {extra && <ExtraQuestionsEditor initial={extra} />}
      <FormEditor groups={form.groups} initial={labels} />
    </div>
  );
}
