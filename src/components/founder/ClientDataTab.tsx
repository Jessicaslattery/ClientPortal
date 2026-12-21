import { prisma } from "@/lib/db";
import {
  saveGoal, deleteGoal, saveWin, deleteWin,
  saveCheckIn, deleteCheckIn, saveScorecard, deleteScorecard,
} from "@/app/(founder)/clients/[id]/data-actions";

const input = "w-full border border-[#E5DFD3] rounded px-3 py-2 text-sm bg-white";
const label = "block text-xs text-[#8A8578] mb-1";
const btn = "px-4 py-2 rounded text-sm bg-[#1A1917] text-white";
const danger = "px-4 py-2 rounded text-sm border border-red-300 text-red-700";

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="mb-10">
      <h3 className="text-lg font-medium text-[#1A1917]">{title}</h3>
      {hint && <p className="text-sm text-[#8A8578] mb-4">{hint}</p>}
      <div className="space-y-3 mt-3">{children}</div>
    </section>
  );
}

function Row({ summary, children }: { summary: React.ReactNode; children: React.ReactNode }) {
  return (
    <details className="border border-[#E5DFD3] rounded-lg bg-white/60">
      <summary className="cursor-pointer px-4 py-3 text-sm flex items-center justify-between gap-4">{summary}</summary>
      <div className="px-4 pb-4 pt-2 border-t border-[#E5DFD3]">{children}</div>
    </details>
  );
}

function GoalFields({ g }: { g?: { title: string; description: string | null; baselineNote: string | null; targetNote: string | null; progressPercent: number; status: string } }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="sm:col-span-2"><label className={label}>Title</label><input name="title" required defaultValue={g?.title} className={input} /></div>
      <div className="sm:col-span-2"><label className={label}>Description</label><textarea name="description" defaultValue={g?.description ?? ""} rows={2} className={input} /></div>
      <div><label className={label}>Starting point</label><input name="baselineNote" defaultValue={g?.baselineNote ?? ""} className={input} /></div>
      <div><label className={label}>Target</label><input name="targetNote" defaultValue={g?.targetNote ?? ""} className={input} /></div>
      <div><label className={label}>Progress %</label><input name="progressPercent" type="number" min={0} max={100} defaultValue={g?.progressPercent ?? 0} className={input} /></div>
      <div>
        <label className={label}>Status</label>
        <select name="status" defaultValue={g?.status ?? "active"} className={input}>
          <option value="active">Active</option><option value="achieved">Achieved</option><option value="paused">Paused</option>
        </select>
      </div>
      {g && <div className="sm:col-span-2"><label className={label}>Progress note (shown in history if % changed)</label><input name="note" className={input} /></div>}
    </div>
  );
}

export async function ClientDataTab({ clientId }: { clientId: string }) {
  const [goals, wins, checkIns, scorecards] = await Promise.all([
    prisma.goal.findMany({ where: { clientProfileId: clientId }, orderBy: { createdAt: "asc" } }),
    prisma.clientWin.findMany({ where: { clientProfileId: clientId }, orderBy: { celebratedAt: "desc" } }),
    prisma.checkIn.findMany({ where: { clientProfileId: clientId }, orderBy: { createdAt: "desc" }, take: 20 }),
    prisma.weeklyScorecard.findMany({ where: { clientProfileId: clientId }, orderBy: { weekStart: "desc" }, take: 20 }),
  ]);

  return (
    <div>
      <Section title="Goals" hint="What the client sees on their Goals page and home dashboard.">
        {goals.map((g) => (
          <Row key={g.id} summary={<><span>{g.title}</span><span className="text-[#8A8578]">{g.progressPercent}% · {g.status}</span></>}>
            <form action={saveGoal.bind(null, clientId, g.id)} className="space-y-3">
              <GoalFields g={g} />
              <button className={btn}>Save goal</button>
            </form>
            <form action={deleteGoal.bind(null, clientId, g.id)} className="mt-2"><button className={danger}>Delete goal</button></form>
          </Row>
        ))}
        <Row summary={<span className="text-[#8A8578]">+ Add goal</span>}>
          <form action={saveGoal.bind(null, clientId, null)} className="space-y-3"><GoalFields /><button className={btn}>Add goal</button></form>
        </Row>
      </Section>

      <Section title="Wins" hint="Shown on the client's Wins page.">
        {wins.map((w) => (
          <Row key={w.id} summary={<><span>{w.title}</span><span className="text-[#8A8578]">{w.category}</span></>}>
            <form action={saveWin.bind(null, clientId, w.id)} className="space-y-3">
              <div><label className={label}>Title</label><input name="title" required defaultValue={w.title} className={input} /></div>
              <div><label className={label}>Details</label><textarea name="description" defaultValue={w.description ?? ""} rows={2} className={input} /></div>
              <div><label className={label}>Category</label>
                <select name="category" defaultValue={w.category} className={input}>
                  {["general", "revenue", "milestone", "personal", "other"].map((c) => <option key={c}>{c}</option>)}
                </select></div>
              <button className={btn}>Save win</button>
            </form>
            <form action={deleteWin.bind(null, clientId, w.id)} className="mt-2"><button className={danger}>Delete win</button></form>
          </Row>
        ))}
        <Row summary={<span className="text-[#8A8578]">+ Add win</span>}>
          <form action={saveWin.bind(null, clientId, null)} className="space-y-3">
            <div><label className={label}>Title</label><input name="title" required className={input} /></div>
            <div><label className={label}>Details</label><textarea name="description" rows={2} className={input} /></div>
            <div><label className={label}>Category</label>
              <select name="category" className={input}>{["general", "revenue", "milestone", "personal", "other"].map((c) => <option key={c}>{c}</option>)}</select></div>
            <button className={btn}>Add win</button>
          </form>
        </Row>
      </Section>

      <Section title="Check-ins" hint="Edit or remove a client's submitted check-ins.">
        {checkIns.length === 0 && <p className="text-sm text-[#8A8578]">No check-ins yet.</p>}
        {checkIns.map((c) => (
          <Row key={c.id} summary={<><span>Week {c.weekNumber} · {c.createdAt.toLocaleDateString("en-AU")}</span><span className="text-[#8A8578]">Energy {c.energyScore}/10</span></>}>
            <form action={saveCheckIn.bind(null, clientId, c.id)} className="space-y-3">
              {([["completed", "Completed", c.completed], ["notCompleted", "Not completed", c.notCompleted], ["shifted", "What shifted", c.shifted], ["stuck", "Stuck on", c.stuck]] as const).map(([n, l, v]) => (
                <div key={n}><label className={label}>{l}</label><textarea name={n} defaultValue={v} rows={2} className={input} /></div>
              ))}
              <div className="grid gap-3 sm:grid-cols-2">
                <div><label className={label}>Energy (1-10)</label><input name="energyScore" type="number" min={1} max={10} defaultValue={c.energyScore} className={input} /></div>
                <div><label className={label}>Energy note</label><input name="energyNote" defaultValue={c.energyNote ?? ""} className={input} /></div>
              </div>
              <div><label className={label}>Bottleneck</label><input name="bottleneck" defaultValue={c.bottleneck ?? ""} className={input} /></div>
              <div><label className={label}>Call notes</label><textarea name="callNotes" defaultValue={c.callNotes ?? ""} rows={2} className={input} /></div>
              <button className={btn}>Save check-in</button>
            </form>
            <form action={deleteCheckIn.bind(null, clientId, c.id)} className="mt-2"><button className={danger}>Delete check-in</button></form>
          </Row>
        ))}
      </Section>

      <Section title="Weekly scorecards" hint="The numbers clients enter with their check-in.">
        {scorecards.length === 0 && <p className="text-sm text-[#8A8578]">No scorecards yet.</p>}
        {scorecards.map((s) => (
          <Row key={s.id} summary={<><span>Week of {s.weekStart.toLocaleDateString("en-AU", { timeZone: "UTC" })}</span><span className="text-[#8A8578]">{s.revenue != null ? `$${s.revenue}` : "no revenue"}</span></>}>
            <form action={saveScorecard.bind(null, clientId, s.id)} className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-3">
                {([["revenue", "Revenue", s.revenue], ["leads", "Leads", s.leads], ["callsBooked", "Calls booked", s.callsBooked], ["callsConverted", "Calls converted", s.callsConverted], ["contentPieces", "Content pieces", s.contentPieces], ["hoursWorked", "Hours worked", s.hoursWorked], ["energyScore", "Energy", s.energyScore], ["currentClients", "Current clients", s.currentClients]] as const).map(([n, l, v]) => (
                  <div key={n}><label className={label}>{l}</label><input name={n} type="number" step="any" defaultValue={v ?? ""} className={input} /></div>
                ))}
              </div>
              <div><label className={label}>Biggest win</label><input name="biggestWin" defaultValue={s.biggestWin ?? ""} className={input} /></div>
              <div><label className={label}>Biggest block</label><input name="biggestBlock" defaultValue={s.biggestBlock ?? ""} className={input} /></div>
              <button className={btn}>Save scorecard</button>
            </form>
            <form action={deleteScorecard.bind(null, clientId, s.id)} className="mt-2"><button className={danger}>Delete scorecard</button></form>
          </Row>
        ))}
      </Section>
    </div>
  );
}
