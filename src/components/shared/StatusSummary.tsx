// To do / Working on it / Complete tiles plus a progress ring. Used by the founder and client planners.
const ITEMS = [
  { key: "todo", label: "To Do", color: "#8C735A" },
  { key: "working_on_it", label: "Working On It", color: "#8A6D3B" },
  { key: "complete", label: "Complete", color: "#2D6A4F" },
] as const;

export function StatusSummary({ posts }: { posts: { status: string }[] }) {
  const total = posts.length;
  const count = (k: string) => posts.filter((p) => p.status === k).length;
  const done = count("complete");
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  const r = 26, c = 2 * Math.PI * r;
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      <div className="col-span-2 md:col-span-1 md:order-last rounded-2xl border border-[#EDEBE6] bg-white p-4 flex items-center justify-center gap-3">
        <svg width="64" height="64" viewBox="0 0 64 64" role="img" aria-label={`${pct}% complete`}>
          <circle cx="32" cy="32" r={r} fill="none" stroke="#EDEBE6" strokeWidth="6" />
          <circle cx="32" cy="32" r={r} fill="none" stroke="#2D6A4F" strokeWidth="6" strokeLinecap="round"
            strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} transform="rotate(-90 32 32)" />
          <text x="32" y="36" textAnchor="middle" fontSize="13" fill="#1A1917">{pct}%</text>
        </svg>
        <div>
          <p className="text-sm text-[#1A1917]">{done} of {total}</p>
          <p className="text-[10px] tracking-[0.1em] text-[#b0a89e]">posted this month</p>
        </div>
      </div>
      {ITEMS.map((i) => (
        <div key={i.key} className="rounded-2xl border border-[#EDEBE6] bg-white p-4 text-center">
          <p className="text-2xl font-[300]" style={{ color: i.color }}>{count(i.key)}</p>
          <p className="text-[10px] tracking-[0.1em] text-[#b0a89e] mt-0.5">{i.label}</p>
        </div>
      ))}
    </div>
  );
}
