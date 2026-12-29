import Link from "next/link";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { withTable } from "@/lib/ensureTable";
import { revalidatePath } from "next/cache";
import { buildContentIdeas } from "@/lib/contentThemes";

export const dynamic = "force-dynamic";

const RANGES = [{ d: 30, label: "30 days" }, { d: 90, label: "90 days" }, { d: 365, label: "1 year" }];
const KIND_LABEL = { message: "message", call: "call", task: "task", "check-in": "check-in" } as const;

async function toggleUsed(id: string, used: boolean) {
  "use server";
  await requireAuth("founder");
  await prisma.clientContentIdea.update({ where: { id }, data: { used } });
  revalidatePath("/content-ideas");
}
async function removeIdea(id: string) {
  "use server";
  await requireAuth("founder");
  await prisma.clientContentIdea.delete({ where: { id } });
  revalidatePath("/content-ideas");
}

export default async function ContentIdeasPage({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  await requireAuth("founder");
  const { range } = await searchParams;
  const days = RANGES.some((r) => String(r.d) === range) ? Number(range) : 90;
  const data = await buildContentIdeas(days);
  const clientIdeas = await withTable("ClientContentIdea", () => prisma.clientContentIdea.findMany({ orderBy: [{ used: "asc" }, { createdAt: "desc" }], take: 300 })).catch(() => []);
  const owners = await prisma.clientProfile.findMany({ where: { id: { in: [...new Set(clientIdeas.map((i) => i.clientProfileId))] } }, select: { id: true, founderName: true } });
  const nameOf = new Map(owners.map((o) => [o.id, o.founderName]));
  const total = data.counts.message + data.counts.call + data.counts.task + data.counts["check-in"];

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="border-b border-[#EDEBE6] pb-6">
        <p className="text-[9px] tracking-[0.22em] uppercase text-[#7a7268] mb-1">Socials</p>
        <h1 className="text-4xl md:text-5xl font-[300] text-[#1A1917]">Content Ideas</h1>
        <p className="mt-1.5 text-sm text-[#7a7268]">
          Topics your clients keep raising, pulled from their messages, check-ins, call transcripts and tasks. Use them for posts, stories and education.
        </p>
      </div>

      <div className="rounded-2xl border border-[#EDEBE6] bg-white p-6 space-y-4">
        <div>
          <h2 className="text-xl font-[300] text-[#1A1917]">Ideas from your clients</h2>
          <p className="text-xs text-[#7a7268] mt-1">Typed in by clients on their My Content Ideas page. Tick one off when you have planned it.</p>
        </div>
        {clientIdeas.length === 0 ? (
          <p className="text-sm text-[#b0a89e]">No ideas yet.</p>
        ) : (
          <ul className="divide-y divide-[#EDEBE6]">
            {clientIdeas.map((i) => (
              <li key={i.id} className={`py-3 flex items-start justify-between gap-3 ${i.used ? "opacity-50" : ""}`}>
                <div className="min-w-0">
                  <p className="text-[10px] tracking-[0.12em] uppercase text-[#8C735A]">{nameOf.get(i.clientProfileId) ?? "Client"} · {i.kind === "story" ? "Story" : "Post"}</p>
                  <p className="text-sm text-[#1A1917] whitespace-pre-wrap break-words mt-0.5">{i.text}</p>
                  {i.inspo && (/^https?:\/\//i.test(i.inspo)
                    ? <a href={i.inspo} target="_blank" rel="noopener noreferrer" className="block text-xs text-[#8B7355] underline mt-1 break-all">Inspo: {i.inspo}</a>
                    : <p className="text-xs text-[#8B7355] mt-1 break-words">Inspo: {i.inspo}</p>)}
                  <p className="text-[10px] text-[#b0a89e] mt-1">{i.createdAt.toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" })}</p>
                </div>
                <div className="flex shrink-0 gap-3">
                  <form action={toggleUsed.bind(null, i.id, !i.used)}><button className="text-[10px] text-[#2D6A4F]">{i.used ? "Undo" : "Planned"}</button></form>
                  <form action={removeIdea.bind(null, i.id)}><button className="text-[10px] text-[#9B2335]/70">Delete</button></form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {RANGES.map((r) => (
          <Link
            key={r.d}
            href={`/content-ideas?range=${r.d}`}
            className={`px-4 py-1.5 rounded-xl text-xs ${r.d === days ? "bg-[#1A1917] text-white" : "border border-[#EDEBE6] text-[#7a7268]"}`}
          >
            Last {r.label}
          </Link>
        ))}
        <span className="text-xs text-[#b0a89e] ml-1">
          Read {data.counts.message} messages, {data.counts["check-in"]} check-ins, {data.counts.call} calls, {data.counts.task} tasks
        </span>
      </div>

      {total === 0 ? (
        <p className="text-sm text-[#b0a89e]">Nothing to read yet for this time range. Ideas appear as clients message you, check in and complete calls.</p>
      ) : data.themes.length === 0 ? (
        <p className="text-sm text-[#b0a89e]">No clear themes yet. Try a longer time range.</p>
      ) : (
        <div className="space-y-5">
          {data.themes.map((t) => (
            <section key={t.key} className="rounded-2xl border border-[#EDEBE6] p-5 md:p-6 space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-lg text-[#1A1917]">{t.label}</h2>
                <p className="text-xs text-[#8C735A]">
                  {t.clients} client{t.clients === 1 ? "" : "s"} · {t.mentions} mention{t.mentions === 1 ? "" : "s"}
                </p>
              </div>
              <p className="text-[11px] text-[#b0a89e]">
                {(["message", "check-in", "call", "task"] as const).filter((k) => t.bySource[k] > 0).map((k) => `${t.bySource[k]} ${KIND_LABEL[k]}${t.bySource[k] === 1 ? "" : "s"}`).join(" · ")}
              </p>
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <p className="text-[10px] tracking-[0.18em] uppercase text-[#7a7268] mb-2">Content and education ideas</p>
                  <ul className="space-y-1.5 text-sm text-[#1A1917] list-disc pl-4">
                    {t.angles.map((a) => <li key={a}>{a}</li>)}
                  </ul>
                </div>
                {t.quotes.length > 0 && (
                  <div>
                    <p className="text-[10px] tracking-[0.18em] uppercase text-[#7a7268] mb-2">From your conversations</p>
                    <ul className="space-y-2">
                      {t.quotes.map((q, i) => (
                        <li key={i} className="text-xs text-[#5a5248] border-l-2 border-[#EDEBE6] pl-3">
                          &ldquo;{q.text}&rdquo;
                          <span className="block text-[10px] text-[#b0a89e] mt-0.5">{q.client}, {KIND_LABEL[q.kind]}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </section>
          ))}
        </div>
      )}

      {data.topWords.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-[10px] tracking-[0.2em] uppercase text-[#7a7268]">Words coming up a lot</h2>
          <div className="flex flex-wrap gap-2">
            {data.topWords.map((w) => (
              <span key={w.word} className="text-xs px-3 py-1 rounded-full bg-[#F5F2ED] text-[#5a5248]">
                {w.word} <span className="text-[#b0a89e]">{w.count}</span>
              </span>
            ))}
          </div>
          <p className="text-[11px] text-[#b0a89e]">These come from what clients write themselves. They are a prompt for content, not a verdict.</p>
        </section>
      )}
    </div>
  );
}
