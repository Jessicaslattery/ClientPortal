import { prisma } from "@/lib/db";

const KEY = "seed:em-session-2026-12-29";
const day = (d: string) => new Date(`${d}T12:00:00Z`);

const SUMMARY = `WINS
- Signed a new client today from a website application, replacing the one who pulled out.
- 4 new website enquiries. One is now signed, and the other 3 have been texted and emailed.
- Em came up first when her mum asked AI for the best fitness coach in Australia. The Perth client and Monday's consult both came from AI.
- Giselle is down 2kg in 2 weeks, plus centimetres.
- Exercise physiology PD points are done before the 31 December deadline.
- 11 people have opted in for the free guides, 7 of them for Sustainable Weight Loss.

LEADS AND SALES
- The client who pulled out cited personal reasons and has not asked for a refund. Em will remind her she is in a contract, but offer a chat in Feb.
- Monday's consult is still deciding, and today's 3pm call was a no-show.
- No calls from the caravan park. Extra spots are open next week.

MARKETING
- Email marketing restarts on Kit's free plan, with 52 weekly emails pre-written and sent on Mondays.
- Muse now unfollows 10 people a day. Next, it will flag Facebook posts from people looking for a coach or PT.
- The free guides work: one opt-in unlocks all 6. They need images.

GOALS
- January: at least 10 new Signature clients.
- End of Q1: 5 AI leads a week.
- Em can comfortably onboard 5 to 10 new clients a week.
- Bring in a DM VA at around 40 clients.`;

const WINS = [
  "Signed a new client today from a website application, replacing the one who pulled out",
  "4 new website enquiries this week, and one is already signed",
  "Came up first when asked AI for the best fitness coach in Australia (the Perth client and Monday's consult both came from AI)",
  "Giselle is down 2kg in 2 weeks, plus centimetres",
  "Exercise physiology PD points done before the 31 December deadline",
  "11 people opted in for the free guides, 7 of them for Sustainable Weight Loss",
];

const DECISIONS = [
  "New client pricing: Signature $89 now, $93 from the week of 4 Jan, $99 from the week of 11 Jan.",
  "New client pricing: Essential $73 now, $83 from the week of 4 Jan and the week of 11 Jan. Nutrition only matches Essential at $83.",
  "Elevate stays at $34 and stays on the website, because AI search favours visible pricing.",
  "Existing clients: Vanessa, Nat and Riley (Signature) go to $79 on the first payment after 30 Jan, then $99 from 30 June.",
  "Existing clients: Lorena (Essential, now $57) goes to $69 after 30 Jan, then $83 from 30 June.",
  "All other Signature clients move to $99, and Essential and Nutrition to $83, from 30 June. Mikayla stays as is.",
  "7 clients need to be told about the January increase.",
];

const EM_TASKS: [string, string][] = [
  ["Film the last 2 reels and get Claude to edit them all", "2026-12-29"],
  ["Go through everything for the challenge", "2026-12-30"],
  ["Complete client check-ins", "2026-12-30"],
  ["Post the January milestone gifts from Portarlington", "2026-12-31"],
  ["Get Muse set up", "2027-01-01"],
  ["Draft the message to the client who pulled out and send it to Jess", "2027-01-01"],
  ["Check the 6 free guides and tell Jess which image you want on each", "2027-01-01"],
  ["Quote $93 Signature and $83 Essential on calls (from Mon 4 Jan)", "2027-01-04"],
  ["Send the approved message to the client who pulled out", "2027-01-08"],
  ["Message all leads in Claude, including the 3 website enquiries and the no-show, and book calls", "2027-01-08"],
  ["Start telling the 7 clients about their price increase", "2027-01-08"],
  ["Quote $99 Signature on calls (from Mon 11 Jan)", "2027-01-11"],
  ["Organise the February milestone gifts", "2027-01-29"],
];

const JESS_TASKS: [string, string][] = [
  ["Finish the portal's automatic Instagram analytics", "2026-12-29"],
  ["Connect Em's Facebook page to Muse and set up the coach/PT post alerts", "2027-01-01"],
  ["Review The Female Collective, Defined Bodies and Hera Performance for AI discoverability", "2027-01-01"],
  ["Set up Kit and import Em's email list from Claude, plus the 11 guide opt-ins", "2027-01-01"],
  ["Get Claude to pre-write 52 weeks of emails and load them as broadcasts", "2027-01-01"],
  ["Take Diana (cancelled) off the client list and recheck the income totals", "2027-01-01"],
  ["Review Em's message to the client who pulled out", "2027-01-04"],
  ["Work out the price increase wording with Em", "2027-01-04"],
  ["Finalise Em's roadmap, including the DM VA at 40 clients", "2027-01-08"],
  ["Add Em's chosen images to the 6 guides", "2027-01-08"],
  ["Finish Em's February content", "2027-01-25"],
];

// Adds the 29 Dec 2026 strategy call notes and both task lists for Emily Gray. Safe to press again.
export async function importEmSession(): Promise<string> {
  const emily = await prisma.clientProfile.findFirst({
    where: { OR: [{ founderName: { contains: "Emily", mode: "insensitive" } }, { businessName: { contains: "Fitness By Em", mode: "insensitive" } }] },
    select: { id: true },
  });
  if (!emily) return "Em's session notes: Emily Gray is not in the portal yet.";

  const when = day("2026-12-29");
  const call = await prisma.call.findFirst({ where: { clientProfileId: emily.id, title: "Weekly Strategy Call", scheduledAt: { gte: new Date("2026-12-29T00:00:00Z"), lt: new Date("2026-12-30T00:00:00Z") } }, select: { id: true } });
  let notes = "session notes already there";
  const data = {
    summaryStatus: "approved",
    summaryContent: SUMMARY,
    keyDecisions: JSON.stringify(DECISIONS),
    nextSteps: JSON.stringify(EM_TASKS.map(([t, d]) => `${t} (${new Date(`${d}T12:00:00Z`).toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" })})`)),
  };
  if (!call) {
    await prisma.call.create({ data: { clientProfileId: emily.id, title: "Weekly Strategy Call", scheduledAt: when, completedAt: when, ...data } });
    notes = "session notes added";
  } else {
    const done = await prisma.appContent.findUnique({ where: { key: KEY } }).catch(() => null);
    if (!done) { await prisma.call.update({ where: { id: call.id }, data }); notes = "session notes updated"; }
  }

  const have = await prisma.task.findMany({ where: { clientProfileId: emily.id }, select: { title: true, assignedTo: true } });
  const seen = new Set(have.map((t) => `${t.assignedTo}|${t.title.trim().toLowerCase()}`));
  const rows = [
    ...EM_TASKS.map(([title, d]) => ({ title, d, assignedTo: "client", owner: "Client" })),
    ...JESS_TASKS.map(([title, d]) => ({ title, d, assignedTo: "founder", owner: "Jess" })),
  ].filter((r) => !seen.has(`${r.assignedTo}|${r.title.trim().toLowerCase()}`));
  if (rows.length) {
    await prisma.task.createMany({
      data: rows.map((r) => ({ clientProfileId: emily.id, title: r.title, assignedTo: r.assignedTo, owner: r.owner, category: "Operations", priority: "medium", dueDate: day(r.d), source: "session-2026-12-29" })),
    });
  }
  await prisma.appContent.upsert({ where: { key: KEY }, create: { key: KEY, value: "done" }, update: { value: "done" } }).catch(() => {});
  const haveWins = await prisma.clientWin.findMany({ where: { clientProfileId: emily.id }, select: { title: true } });
  const seenWins = new Set(haveWins.map((w) => w.title.trim().toLowerCase()));
  const newWins = WINS.filter((w) => !seenWins.has(w.trim().toLowerCase()));
  if (newWins.length) {
    await prisma.clientWin.createMany({ data: newWins.map((title) => ({ clientProfileId: emily.id, title, category: "session", celebratedAt: when })) });
  }
  const em = rows.filter((r) => r.assignedTo === "client").length;
  return `Em's 29 Dec session: ${notes}, ${em} tasks added to Em's tasks and ${rows.length - em} to My Tasks, ${newWins.length} wins added to her Wins.`;
}
