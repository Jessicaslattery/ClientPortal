type Entry = { id: string; summary: string; createdAt: Date };

function dayLabel(d: Date) {
  return d.toLocaleDateString("en-AU", { timeZone: "Australia/Brisbane", weekday: "long", day: "numeric", month: "long" });
}

type SessionNote = { id: string; title: string; scheduledAt: Date; summaryContent: string | null; keyDecisions: string | null; nextSteps: string | null };
type Win = { id: string; title: string; description: string | null; celebratedAt: Date };

function list(json: string | null): string[] {
  try { const v = JSON.parse(json ?? "[]"); return Array.isArray(v) ? v.map(String) : []; } catch { return []; }
}
const fullDay = (d: Date) => d.toLocaleDateString("en-AU", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: "numeric" });

function SessionNotesAndWins({ sessionNotes, wins }: { sessionNotes: SessionNote[]; wins: Win[] }) {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#EDEBE6] p-5">
        <p className="text-[10px] tracking-[0.15em] text-[#b0a89e] mb-3">Session notes by date ({sessionNotes.length})</p>
        {sessionNotes.length === 0 ? (
          <p className="text-sm text-[#b0a89e]">No session notes yet. Notes you add to a call show up here.</p>
        ) : (
          <div className="space-y-2">
            {sessionNotes.map((n, i) => (
              <details key={n.id} open={i === 0} className="rounded-xl border border-[#EDEBE6] bg-white">
                <summary className="cursor-pointer px-4 py-3 flex items-center justify-between gap-3 text-sm text-[#1A1917]">
                  <span>{n.title}</span>
                  <span className="text-xs text-[#b0a89e]">{fullDay(n.scheduledAt)}</span>
                </summary>
                <div className="px-4 pb-4 space-y-4">
                  <p className="text-sm text-[#5C5550] leading-6 whitespace-pre-wrap">{n.summaryContent}</p>
                  {list(n.keyDecisions).length > 0 && (
                    <div>
                      <p className="text-[10px] tracking-[0.12em] uppercase text-[#b0a89e] mb-1">Key decisions</p>
                      <ul className="list-disc pl-5 text-sm text-[#5C5550] space-y-1">{list(n.keyDecisions).map((d, k) => <li key={k}>{d}</li>)}</ul>
                    </div>
                  )}
                  {list(n.nextSteps).length > 0 && (
                    <div>
                      <p className="text-[10px] tracking-[0.12em] uppercase text-[#b0a89e] mb-1">Next steps</p>
                      <ul className="list-disc pl-5 text-sm text-[#5C5550] space-y-1">{list(n.nextSteps).map((d, k) => <li key={k}>{d}</li>)}</ul>
                    </div>
                  )}
                </div>
              </details>
            ))}
          </div>
        )}
      </div>
      <div className="rounded-2xl border border-[#EDEBE6] p-5">
        <p className="text-[10px] tracking-[0.15em] text-[#b0a89e] mb-3">Client wins by date ({wins.length})</p>
        {wins.length === 0 ? (
          <p className="text-sm text-[#b0a89e]">No wins yet. Wins from check-ins, session notes and anything they log show up here.</p>
        ) : (
          <div className="space-y-2">
            {wins.map((w) => (
              <div key={w.id} className="flex gap-4 text-sm">
                <span className="w-32 shrink-0 text-xs text-[#b0a89e] pt-0.5">{w.celebratedAt.toLocaleDateString("en-AU", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" })}</span>
                <span className="text-[#1A1917]">{w.title}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function ClientActivityTab({ entries, sessionNotes = [], wins = [] }: { entries: Entry[]; sessionNotes?: SessionNote[]; wins?: Win[] }) {
  if (entries.length === 0) {
    return (
      <div className="space-y-6">
      <SessionNotesAndWins sessionNotes={sessionNotes} wins={wins} />
      <div className="rounded-2xl border border-dashed border-[#EDEBE6] p-10 text-center">
        <p className="text-sm text-[#7a7268]">Nothing logged yet.</p>
        <p className="text-xs text-[#b0a89e] mt-1">Whatever this client does in the portal will show up here with the time. Only you can see this.</p>
      </div>
      </div>
    );
  }
  const groups: { day: string; items: Entry[] }[] = [];
  for (const e of entries) {
    const day = dayLabel(e.createdAt);
    const last = groups[groups.length - 1];
    if (last && last.day === day) last.items.push(e);
    else groups.push({ day, items: [e] });
  }
  return (
    <div className="space-y-6">
    <SessionNotesAndWins sessionNotes={sessionNotes} wins={wins} />
    <div className="rounded-2xl border border-[#EDEBE6] p-5 space-y-6">
      <p className="text-[10px] tracking-[0.15em] text-[#b0a89e]">Activity log (only visible to you, times in Brisbane)</p>
      {groups.map((g) => (
        <div key={g.day}>
          <p className="text-xs text-[#7a7268] mb-2">{g.day}</p>
          <div className="space-y-1.5">
            {g.items.map((e) => (
              <div key={e.id} className="flex gap-4 text-sm">
                <span className="w-16 shrink-0 text-xs text-[#b0a89e] pt-0.5">
                  {e.createdAt.toLocaleTimeString("en-AU", { timeZone: "Australia/Brisbane", hour: "numeric", minute: "2-digit" })}
                </span>
                <span className="text-[#1A1917]">{e.summary}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
    </div>
  );
}
