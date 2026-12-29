import { prisma } from "@/lib/db";

// Themes that coaching and consulting clients bring up, with content and education angles for each.
type Theme = { key: string; label: string; pattern: RegExp; angles: string[] };

const re = (words: string) => new RegExp(`\\b(?:${words})\\b`, "i");

export const THEMES: Theme[] = [
  { key: "pricing", label: "Pricing and raising prices", pattern: re("pric(?:e|es|ing|ed)|rates?|charg(?:e|es|ing)|undercharg\\w*|discount\\w*|packages?|fees?|afford\\w*|expensive|too (?:much|dear)"),
    angles: ["Reel: 3 signs you are undercharging (and what to do about it)", "Carousel: how to raise your prices without losing clients", "Education: a simple pricing script for the money conversation"] },
  { key: "time", label: "Time, overwhelm and prioritising", pattern: re("overwhelm\\w*|busy|no time|time management|prioriti[sz]\\w*|juggl\\w*|too much on|swamped|burn(?:t|ed)? ?out|exhaust\\w*|stretched"),
    angles: ["Reel: the 3 task rule for overloaded business owners", "Carousel: a weekly planning template you can steal", "Education: how to decide what to drop when everything feels urgent"] },
  { key: "consistency", label: "Consistency, habits and follow through", pattern: re("consisten\\w*|habits?|routine\\w*|motivat\\w*|discipline|stick(?:ing)? to|follow(?:ing)? through|procrastinat\\w*|start(?:ing)? again|fall(?:ing)? off"),
    angles: ["Reel: why 80% consistency beats perfect", "Carousel: build a routine that survives a bad week", "Education: what to do the day after you fall off"] },
  { key: "mindset", label: "Confidence, mindset and self doubt", pattern: re("confiden\\w*|imposter|impostor|self[- ]doubt|doubt(?:ing)?|fear|scared|nervous|anxi\\w*|comparison|compar(?:e|ing)|worth|believe in|mindset|overthink\\w*|perfection\\w*"),
    angles: ["Talking head: what I tell clients when imposter syndrome hits", "Story series: the thought that keeps you stuck and the reframe", "Education: how to act before you feel confident"] },
  { key: "leads", label: "Leads, sales and getting clients", pattern: re("leads?|sales?|selling|new clients?|enquir\\w*|prospects?|dms?|discovery call|close[sd]?|conversion|book(?:ing|ed)? (?:a )?call|pipeline|follow[- ]?up"),
    angles: ["Reel: how to turn a DM into a booked call", "Carousel: a simple weekly lead routine", "Education: how to follow up without feeling pushy"] },
  { key: "social", label: "Social media and content creation", pattern: re("instagram|reels?|stories|story|posts?|posting|content|captions?|hooks?|carousel\\w*|algorithm|followers?|engagement|views|reach|tiktok|hashtags?"),
    angles: ["Reel: what to post when you have nothing to say", "Carousel: content ideas pulled from your own client questions", "Education: how hooks work and 10 you can use today"] },
  { key: "systems", label: "Systems, processes and automation", pattern: re("systems?|process(?:es)?|automat\\w*|templates?|sops?|workflow\\w*|tools?|software|crm|spreadsheet\\w*|organi[sz]\\w*|admin|onboarding"),
    angles: ["Carousel: the 5 systems every solo coach needs", "Reel: what to automate first", "Education: build a client onboarding that runs itself"] },
  { key: "team", label: "Hiring, delegating and team", pattern: re("hir(?:e|ing)|delegat\\w*|team|assistant|virtual assistant|va|contractor\\w*|outsourc\\w*|staff|employee\\w*"),
    angles: ["Reel: the first thing to hand off", "Carousel: how to brief a VA properly", "Education: when you are ready to hire"] },
  { key: "retention", label: "Client results, retention and experience", pattern: re("retention|renew\\w*|churn|cancel\\w*|results?|testimonial\\w*|case stud\\w*|referral\\w*|client experience|keep(?:ing)? clients|drop(?:ped)? off|ghost\\w*"),
    angles: ["Reel: why clients quit at week 6 and how to stop it", "Carousel: collect testimonials without awkwardness", "Education: build a referral habit into your client journey"] },
  { key: "money", label: "Money, revenue and cash flow", pattern: re("revenue|income|profit\\w*|cash ?flow|money|budget\\w*|expenses?|tax|invoice\\w*|accounting|bookkeep\\w*|financ\\w*|bills|savings?"),
    angles: ["Carousel: the 4 numbers a coach should check weekly", "Reel: pay yourself first as a business owner", "Education: simple profit first for solo businesses"] },
  { key: "positioning", label: "Niche, offer and brand", pattern: re("niche|offers?|position\\w*|brand\\w*|messag\\w*|target audience|ideal client|usp|different\\w*|signature|program(?:me)?s?|launch\\w*"),
    angles: ["Reel: how to say who you help in one sentence", "Carousel: the offer checklist", "Education: find your niche using your best clients"] },
  { key: "balance", label: "Boundaries and work life balance", pattern: re("boundar\\w*|work[- ]life|balance|weekends?|holidays?|time off|family|kids|children|mum|mom|sick|rest|switch off|after hours"),
    angles: ["Talking head: why I stopped answering messages at night", "Carousel: set client boundaries without guilt", "Education: build a business around your life, not the other way round"] },
  { key: "numbers", label: "Tracking, goals and data", pattern: re("track\\w*|goals?|targets?|kpis?|metrics?|numbers|data|analytics|scorecard|measure\\w*|progress"),
    angles: ["Carousel: what to track in your business each week", "Reel: set a goal you will actually hit", "Education: read your Instagram analytics in 5 minutes"] },
  { key: "health", label: "Training, nutrition and client coaching topics", pattern: re("nutrition|macros?|protein|calori\\w*|weight|fat loss|training|workout\\w*|gym|exercise|strength|meal\\w*|diet\\w*|steps|sleep|hydrat\\w*|cycle|period|menopaus\\w*"),
    angles: ["Reel: the question my clients ask most about food", "Carousel: myth vs fact from this week's client chats", "Education: a simple explainer on the topic they keep asking about"] },
];

const STOP = new Set("the a an and or but if then so to of in on at for with from by as is are was were be been being it its this that these those i me my we our you your they their he she him her them do does did done have has had not no yes can could would should will just really very also too more most much many some any all about up out over into than when what which who how why where there here get got going go went make made let like want need think know see look feel felt say said thanks thank hi hey hello ok okay yeah good great sure one two still back again now today tomorrow week weeks day days time next last".split(" "));

// Some fields hold a JSON list of strings; turn them into plain sentences.
function plain(v: string | null | undefined): string {
  if (!v) return "";
  const t = v.trim();
  if (t.startsWith("[")) {
    try {
      const a = JSON.parse(t);
      if (Array.isArray(a)) return a.map((x) => (typeof x === "string" ? x : JSON.stringify(x))).join(". ");
    } catch {}
  }
  return t;
}

function snippetsOf(text: string, pattern: RegExp): string[] {
  return text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 20 && pattern.test(s))
    .map((s) => (s.length > 170 ? s.slice(0, 167) + "..." : s));
}

export type SourceKind = "message" | "call" | "task" | "check-in";
type Doc = { kind: SourceKind; client: string; clientId: string | null; text: string };

export type ThemeResult = {
  key: string;
  label: string;
  mentions: number;
  clients: number;
  bySource: Record<SourceKind, number>;
  quotes: { text: string; kind: SourceKind; client: string }[];
  angles: string[];
};

export type ContentIdeasData = {
  days: number;
  counts: Record<SourceKind, number>;
  themes: ThemeResult[];
  topWords: { word: string; count: number }[];
};

export async function buildContentIdeas(days: number): Promise<ContentIdeasData> {
  const since = new Date(Date.now() - days * 86400_000);
  const [messages, calls, tasks, checkIns] = await Promise.all([
    prisma.message.findMany({
      where: { senderRole: "client", createdAt: { gte: since } },
      select: { content: true, clientProfileId: true, clientProfile: { select: { founderName: true } } },
      orderBy: { createdAt: "desc" },
      take: 3000,
    }),
    prisma.call.findMany({
      where: { scheduledAt: { gte: since } },
      select: { title: true, transcript: true, summaryContent: true, keyDecisions: true, nextSteps: true, clientProfileId: true, clientProfile: { select: { founderName: true } } },
      orderBy: { scheduledAt: "desc" },
      take: 120,
    }),
    prisma.task.findMany({
      where: { createdAt: { gte: since }, clientProfileId: { not: null }, source: { not: "setup-todo" } },
      select: { title: true, description: true, notes: true, clientProfileId: true, clientProfile: { select: { founderName: true } } },
      orderBy: { createdAt: "desc" },
      take: 3000,
    }),
    prisma.checkIn.findMany({
      where: { createdAt: { gte: since } },
      select: { stuck: true, bottleneck: true, notCompleted: true, clientExperience: true, preCallNote: true, clientProfileId: true, clientProfile: { select: { founderName: true } } },
      orderBy: { createdAt: "desc" },
      take: 1500,
    }),
  ]);

  const docs: Doc[] = [];
  for (const m of messages) docs.push({ kind: "message", client: m.clientProfile.founderName, clientId: m.clientProfileId, text: m.content });
  for (const c of calls) {
    const parts = [plain(c.summaryContent), plain(c.keyDecisions), plain(c.nextSteps), (c.transcript ?? "").slice(0, 60000)].filter(Boolean).join("\n");
    if (parts) docs.push({ kind: "call", client: c.clientProfile.founderName, clientId: c.clientProfileId, text: parts });
  }
  for (const t of tasks) docs.push({ kind: "task", client: t.clientProfile?.founderName ?? "", clientId: t.clientProfileId, text: [t.title, t.description, t.notes].filter(Boolean).join(". ") });
  for (const c of checkIns) {
    const parts = [c.stuck, c.bottleneck, c.notCompleted, c.clientExperience, c.preCallNote].filter((x) => x && x.trim().length > 3).join("\n");
    if (parts) docs.push({ kind: "check-in", client: c.clientProfile.founderName, clientId: c.clientProfileId, text: parts });
  }

  const counts: Record<SourceKind, number> = { message: 0, call: 0, task: 0, "check-in": 0 };
  for (const d of docs) counts[d.kind]++;

  const themes: ThemeResult[] = THEMES.map((t) => {
    const people = new Set<string>();
    const bySource: Record<SourceKind, number> = { message: 0, call: 0, task: 0, "check-in": 0 };
    const quotes: ThemeResult["quotes"] = [];
    let mentions = 0;
    for (const d of docs) {
      if (!t.pattern.test(d.text)) continue;
      mentions++;
      bySource[d.kind]++;
      if (d.clientId) people.add(d.clientId);
      // Client's own words are the best quotes: prefer messages and check-ins.
      if (quotes.length < 40 && d.kind !== "task") {
        for (const s of snippetsOf(d.text, t.pattern).slice(0, 2)) quotes.push({ text: s, kind: d.kind, client: d.client });
      }
    }
    // Spread quotes across clients and prefer the client's own channels.
    const rank = (k: SourceKind) => (k === "check-in" ? 0 : k === "message" ? 1 : 2);
    const seen = new Set<string>();
    const picked = quotes
      .sort((a, b) => rank(a.kind) - rank(b.kind))
      .filter((q) => (seen.has(q.client) ? false : (seen.add(q.client), true)))
      .slice(0, 4);
    return { key: t.key, label: t.label, mentions, clients: people.size, bySource, quotes: picked, angles: t.angles };
  })
    .filter((t) => t.mentions > 0)
    .sort((a, b) => b.clients - a.clients || b.mentions - a.mentions);

  // Words that keep coming up in what clients write themselves.
  const freq = new Map<string, number>();
  for (const d of docs) {
    if (d.kind !== "message" && d.kind !== "check-in") continue;
    for (const w of new Set(d.text.toLowerCase().match(/[a-z][a-z'-]{3,}/g) ?? [])) {
      if (STOP.has(w)) continue;
      freq.set(w, (freq.get(w) ?? 0) + 1);
    }
  }
  const topWords = [...freq.entries()].filter(([, n]) => n >= 3).sort((a, b) => b[1] - a[1]).slice(0, 24).map(([word, count]) => ({ word, count }));

  return { days, counts, themes, topWords };
}
