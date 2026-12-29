import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { withTable } from "@/lib/ensureTable";
import { IdeaForm } from "@/components/client/IdeaForm";
import { deleteMyIdeaAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "My Content Ideas · Pivot Co." };

export default async function MyIdeasPage() {
  const session = await requireAuth("client");
  if (!session.clientProfileId) redirect("/login");
  const clientProfileId = session.clientProfileId;
  const ideas = await withTable("ClientContentIdea", () =>
    prisma.clientContentIdea.findMany({ where: { clientProfileId }, orderBy: { createdAt: "desc" }, take: 200 })
  );
  const section = (kind: "post" | "story", title: string, blurb: string, placeholder: string) => {
    const list = ideas.filter((i) => i.kind === kind);
    return (
      <div className="rounded-2xl border border-[#EDEBE6] bg-white p-6 space-y-5">
        <div>
          <h2 className="text-xl font-[300] text-[#1A1917]">{title}</h2>
          <p className="text-xs text-[#7a7268] mt-1">{blurb}</p>
        </div>
        <IdeaForm kind={kind} placeholder={placeholder} />
        {list.length > 0 && (
          <ul className="divide-y divide-[#EDEBE6] border-t border-[#EDEBE6]">
            {list.map((i) => (
              <li key={i.id} className="py-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm text-[#1A1917] whitespace-pre-wrap break-words">{i.text}</p>
                  {i.inspo && (/^https?:\/\//i.test(i.inspo)
                    ? <a href={i.inspo} target="_blank" rel="noopener noreferrer" className="block text-xs text-[#8B7355] underline mt-1 break-all">Inspo: {i.inspo}</a>
                    : <p className="text-xs text-[#8B7355] mt-1 break-words">Inspo: {i.inspo}</p>)}
                  <p className="text-[10px] text-[#b0a89e] mt-1">
                    {i.createdAt.toLocaleDateString("en-AU", { day: "numeric", month: "short" })}{i.used ? " · Jess has planned this" : ""}
                  </p>
                </div>
                {!i.used && (
                  <form action={deleteMyIdeaAction.bind(null, i.id)}>
                    <button className="text-[10px] text-[#9B2335]/70 hover:text-[#9B2335]">Remove</button>
                  </form>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  };
  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-4xl font-[300] tracking-tight text-[#1A1917]">My Content Ideas</h1>
        <p className="mt-1 text-sm text-[#7a7268]">Got an idea for a post or a story? Type it and press Enter. It is saved in your list below and Jess sees it too.</p>
      </div>
      {section("post", "Post ideas", "Reels, carousels and photo posts.", "e.g. Show how I plan a week of meals in 10 minutes")}
      {section("story", "Story ideas", "Quick ideas for your Instagram stories.", "e.g. Poll: what do you struggle with most on a Monday?")}
    </div>
  );
}
