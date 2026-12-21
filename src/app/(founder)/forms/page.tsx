import Link from "next/link";
import { requireAuth } from "@/lib/auth";
import { getLabelOverrides } from "@/lib/content";
import forms from "@/lib/formStructure.json";

export const dynamic = "force-dynamic";

export default async function FormsPage() {
  await requireAuth("founder");
  const labels = await getLabelOverrides();
  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-16">
      <div>
        <h1 className="text-4xl font-[300] tracking-tight text-[#1A1917]">Forms</h1>
        <p className="mt-1.5 text-sm text-[#7a7268]">
          Pick a form to edit its questions, hints and section titles. Changes show to clients straight away.
        </p>
      </div>
      <ul className="space-y-3">
        {forms.map((f) => {
          const all = f.groups.flatMap((g) => g.items.map((i) => i.text));
          const edited = all.filter((t) => labels[t]).length;
          return (
            <li key={f.slug}>
              <Link
                href={`/forms/${f.slug}`}
                className="flex items-center justify-between gap-4 rounded-2xl border border-[#EDEBE6] px-5 py-4 hover:border-[#8C735A] transition-colors"
              >
                <div>
                  <p className="text-base text-[#1A1917]">{f.name}</p>
                  <p className="text-xs text-[#7a7268] mt-0.5">{f.desc}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs text-[#7a7268]">{all.length} items</p>
                  {edited > 0 && <p className="text-[10px] text-[#8C735A]">{edited} edited</p>}
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
