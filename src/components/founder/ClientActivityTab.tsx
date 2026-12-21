type Entry = { id: string; summary: string; createdAt: Date };

function dayLabel(d: Date) {
  return d.toLocaleDateString("en-AU", { timeZone: "Australia/Brisbane", weekday: "long", day: "numeric", month: "long" });
}

export function ClientActivityTab({ entries }: { entries: Entry[] }) {
  if (entries.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[#EDEBE6] p-10 text-center">
        <p className="text-sm text-[#7a7268]">Nothing logged yet.</p>
        <p className="text-xs text-[#b0a89e] mt-1">Whatever this client does in the portal will show up here with the time. Only you can see this.</p>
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
  );
}
