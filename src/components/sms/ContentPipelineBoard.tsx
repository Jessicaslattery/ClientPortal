"use client";

import { useState, useTransition, useRef } from "react";
import { advanceStage, deleteContentPiece, saveContentIdea, deleteContentIdea, createContentPiece, updateContentPiece } from "@/app/(sms-client)/social/pipeline/actions";

type NextAction = { id: string; text: string; dueDate?: string; done: boolean };

type Piece = {
  id: string;
  topic: string;
  contentType: string;
  productionStage: string;
  account: string | null;
  postDate: Date;
  hook: string;
  planDetails: string | null;
  shotList: string | null;
  caption: string | null;
  notes: string | null;
  mediaUrl: string | null;
  publishedLink: string | null;
  pillarTag: string | null;
  funnel: string;
  nextActionsJson: string | null;
};

type Idea = { id: string; idea: string; format: string | null; createdAt: Date };

const STAGES = [
  { key: "scripting", label: "Scripting / Planning" },
  { key: "filming",   label: "Filming / To be filmed" },
  { key: "editing",   label: "Editing / Building" },
  { key: "scheduled", label: "Scheduled / Posted" },
  { key: "posted",    label: "Scheduled / Posted" },
] as const;

const DISPLAY_STAGES = [
  { key: "scripting", label: "Scripting / Planning" },
  { key: "filming",   label: "Filming / To be filmed" },
  { key: "editing",   label: "Editing / Building" },
  { key: "scheduled", label: "Scheduled / Posted" },
];

const FORMAT_TYPES = [
  { key: "all",            label: "All",            color: "" },
  { key: "reel",           label: "Reel",           color: "#E07B54" },
  { key: "carousel",       label: "Carousel",       color: "#5B8DB8" },
  { key: "story_sequence", label: "Story sequence", color: "#8B6BB1" },
  { key: "talking_head",   label: "Talking Head",   color: "#C9A227" },
  { key: "picture",        label: "Static",         color: "#6B9E78" },
];

const STAGE_CTA: Record<string, string> = {
  scripting: "Ready to film →",
  filming:   "Filmed, start editing →",
  editing:   "Scheduled →",
  scheduled: "Mark posted →",
  posted:    "Posted ✓",
};

function formatDayDate(d: Date) {
  return new Date(d).toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short" });
}

function formatColor(type: string) {
  return FORMAT_TYPES.find(f => f.key === type)?.color ?? "#7B746B";
}
function formatLabel(type: string) {
  return FORMAT_TYPES.find(f => f.key === type)?.label ?? type;
}

function Dot({ color }: { color: string }) {
  return <span className="w-2 h-2 rounded-full shrink-0" style={{ background: color }} />;
}

// ─── Piece card ──────────────────────────────────────────────────────────────

function PieceCard({ piece, igHandle, onOpen }: { piece: Piece; igHandle: string; onOpen: () => void }) {
  const [, startT] = useTransition();
  const color = formatColor(piece.contentType);
  const handle = piece.account || igHandle || "@handle";
  const isPosted = piece.productionStage === "posted";

  function handleAdvance(e: React.MouseEvent) {
    e.stopPropagation();
    if (isPosted) return;
    startT(() => advanceStage(piece.id));
  }

  return (
    <div
      onClick={onOpen}
      className="bg-white rounded-xl border border-[#EDEBE6] p-4 cursor-pointer hover:border-[#C8B89A]/60 transition-colors space-y-3"
      style={{ borderLeft: `3px solid ${color}` }}
    >
      <p className="text-sm font-[500] text-[#1A1917] leading-5">{piece.topic || "Untitled"}</p>
      <div className="flex items-center gap-1.5 text-[11px] text-[#b0a89e]">
        <Dot color={color} />
        <span>{formatLabel(piece.contentType)}</span>
        <span>·</span>
        <span>{handle}</span>
        <span>·</span>
        <span>{formatDayDate(piece.postDate)}</span>
      </div>
      {!isPosted && (
        <button
          onClick={handleAdvance}
          className="text-[11px] text-[#8C735A] font-[500] hover:text-[#1A1917] transition-colors"
        >
          {STAGE_CTA[piece.productionStage] ?? "→"}
        </button>
      )}
      {isPosted && <span className="text-[11px] text-[#2D6A4F]">Posted ✓</span>}
    </div>
  );
}

// ─── Modal ───────────────────────────────────────────────────────────────────

function PieceModal({ piece, igHandle, onClose }: { piece: Piece | null; igHandle: string; onClose: () => void }) {
  const isNew = piece === null;
  const [, startT] = useTransition();
  const [format, setFormat] = useState(piece?.contentType ?? "reel");
  const isStory = format === "story_sequence";
  const [nextActions, setNextActions] = useState<NextAction[]>(() => {
    if (!piece?.nextActionsJson) return [];
    try { return JSON.parse(piece.nextActionsJson); } catch { return []; }
  });
  const [naText, setNaText] = useState("");
  const [naDate, setNaDate] = useState("");

  function addNextAction() {
    if (!naText.trim()) return;
    setNextActions(p => [...p, { id: crypto.randomUUID(), text: naText.trim(), dueDate: naDate || undefined, done: false }]);
    setNaText(""); setNaDate("");
  }

  function toggleNA(id: string) {
    setNextActions(p => p.map(a => a.id === id ? { ...a, done: !a.done } : a));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    fd.set("nextActionsJson", JSON.stringify(nextActions));
    startT(async () => {
      if (isNew) await createContentPiece(fd);
      else await updateContentPiece(piece!.id, fd);
      onClose();
    });
  }

  async function handleDelete() {
    if (!piece) return;
    startT(async () => { await deleteContentPiece(piece.id); onClose(); });
  }

  if (!isNew && piece === undefined) return null;

  const defaultDate = piece?.postDate
    ? new Date(piece.postDate).toISOString().split("T")[0]
    : new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/30 backdrop-blur-sm p-4" onClick={onClose}>
      <div
        className="bg-white rounded-2xl shadow-xl w-full max-w-xl max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-[#EDEBE6]">
          <p className="text-sm font-[500] text-[#1A1917]">
            {isNew ? "New piece" : (piece?.topic || "Untitled")}
          </p>
          <p className="text-[11px] text-[#b0a89e] mt-0.5">
            {isNew ? "Saves to your pipeline." : "Edit and update this piece."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
          {/* Working title */}
          <div>
            <label className="block text-[11px] text-[#7a7268] mb-1.5">Working title</label>
            <input
              name="topic"
              defaultValue={piece?.topic}
              placeholder="What's this piece about?"
              className="w-full border border-[#EDEBE6] rounded-xl px-3 py-2.5 text-sm text-[#1A1917] placeholder:text-[#b0a89e] focus:outline-none focus:border-[#C8B89A]/60"
            />
          </div>

          {/* Format / Stage / Pillar */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] text-[#7a7268] mb-1.5">Format</label>
              <select name="contentType" value={format} onChange={e => setFormat(e.target.value)}
                className="w-full border border-[#EDEBE6] rounded-xl px-3 py-2.5 text-sm text-[#1A1917] focus:outline-none focus:border-[#C8B89A]/60 bg-white">
                <option value="reel">Reel</option>
                <option value="carousel">Carousel</option>
                <option value="story_sequence">Story sequence</option>
                <option value="talking_head">Talking Head</option>
                <option value="picture">Static</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-[#7a7268] mb-1.5">Stage</label>
              <select name="productionStage" defaultValue={piece?.productionStage ?? "scripting"}
                className="w-full border border-[#EDEBE6] rounded-xl px-3 py-2.5 text-sm text-[#1A1917] focus:outline-none focus:border-[#C8B89A]/60 bg-white">
                <option value="scripting">Scripting / planning</option>
                <option value="filming">Filming</option>
                <option value="editing">Editing / building</option>
                <option value="scheduled">Scheduled</option>
                <option value="posted">Posted</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-[#7a7268] mb-1.5">Pillar</label>
              <input name="pillar" defaultValue={piece?.pillarTag ?? ""}
                placeholder="Pillar tag"
                className="w-full border border-[#EDEBE6] rounded-xl px-3 py-2.5 text-sm text-[#1A1917] placeholder:text-[#b0a89e] focus:outline-none focus:border-[#C8B89A]/60" />
            </div>
          </div>

          {/* Funnel / Account / Publish date */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] text-[#7a7268] mb-1.5">Funnel job</label>
              <select name="funnelJob" defaultValue={piece?.funnel ?? "top"}
                className="w-full border border-[#EDEBE6] rounded-xl px-3 py-2.5 text-sm text-[#1A1917] focus:outline-none focus:border-[#C8B89A]/60 bg-white">
                <option value="top">Attract</option>
                <option value="middle">Nurture</option>
                <option value="bottom">Convert</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-[#7a7268] mb-1.5">Account</label>
              <input name="account" defaultValue={piece?.account ?? igHandle}
                placeholder={igHandle || "@handle"}
                className="w-full border border-[#EDEBE6] rounded-xl px-3 py-2.5 text-sm text-[#1A1917] placeholder:text-[#b0a89e] focus:outline-none focus:border-[#C8B89A]/60" />
            </div>
            <div>
              <label className="block text-[11px] text-[#7a7268] mb-1.5">Publish date</label>
              <input type="date" name="publishDate" defaultValue={defaultDate}
                className="w-full border border-[#EDEBE6] rounded-xl px-3 py-2.5 text-sm text-[#1A1917] focus:outline-none focus:border-[#C8B89A]/60" />
            </div>
          </div>

          {/* Hook */}
          <div>
            <label className="block text-[11px] text-[#7a7268] mb-1.5">Hook</label>
            <textarea name="hook" defaultValue={piece?.hook} rows={2}
              placeholder="The first line or visual that stops the scroll…"
              className="w-full border border-[#EDEBE6] rounded-xl px-3 py-2.5 text-sm text-[#1A1917] placeholder:text-[#b0a89e] focus:outline-none focus:border-[#C8B89A]/60 resize-none" />
          </div>

          {/* Script or slides */}
          <div>
            <label className="block text-[11px] text-[#7a7268] mb-1.5">Script or slides</label>
            <textarea name="scriptOrSlides" defaultValue={piece?.planDetails ?? ""} rows={5}
              placeholder="Slide 1: …&#10;Slide 2: …&#10;&#10;or write your script here"
              className="w-full border border-[#EDEBE6] rounded-xl px-3 py-2.5 text-sm text-[#1A1917] placeholder:text-[#b0a89e] focus:outline-none focus:border-[#C8B89A]/60 resize-none leading-6" />
          </div>

          {/* Shot list */}
          <div>
            <label className="block text-[11px] text-[#7a7268] mb-1.5">Shot list</label>
            <textarea name="shotList" defaultValue={piece?.shotList ?? ""} rows={3}
              placeholder="1. Wide: …&#10;2. Close-up: …&#10;3. Talking head: …"
              className="w-full border border-[#EDEBE6] rounded-xl px-3 py-2.5 text-sm text-[#1A1917] placeholder:text-[#b0a89e] focus:outline-none focus:border-[#C8B89A]/60 resize-none leading-6" />
          </div>

          {/* Caption */}
          <div>
            <label className="block text-[11px] text-[#7a7268] mb-1.5">Caption</label>
            <textarea name="caption" defaultValue={piece?.caption ?? ""} rows={3}
              placeholder="The caption for when this posts…"
              className="w-full border border-[#EDEBE6] rounded-xl px-3 py-2.5 text-sm text-[#1A1917] placeholder:text-[#b0a89e] focus:outline-none focus:border-[#C8B89A]/60 resize-none leading-6" />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-[11px] text-[#7a7268] mb-1.5">Notes</label>
            <textarea name="notes" defaultValue={piece?.notes ?? ""} rows={2}
              placeholder="Anything else worth noting…"
              className="w-full border border-[#EDEBE6] rounded-xl px-3 py-2.5 text-sm text-[#1A1917] placeholder:text-[#b0a89e] focus:outline-none focus:border-[#C8B89A]/60 resize-none" />
          </div>

          {/* Asset / Published links */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-[#7a7268] mb-1.5">Asset link</label>
              <input name="assetLink" defaultValue={piece?.mediaUrl ?? ""}
                placeholder="Canva, Drive, CapCut…"
                className="w-full border border-[#EDEBE6] rounded-xl px-3 py-2.5 text-sm text-[#1A1917] placeholder:text-[#b0a89e] focus:outline-none focus:border-[#C8B89A]/60" />
            </div>
            <div>
              <label className="block text-[11px] text-[#7a7268] mb-1.5">Published link</label>
              <input name="publishedLink" defaultValue={piece?.publishedLink ?? ""}
                placeholder="Once it's live"
                className="w-full border border-[#EDEBE6] rounded-xl px-3 py-2.5 text-sm text-[#1A1917] placeholder:text-[#b0a89e] focus:outline-none focus:border-[#C8B89A]/60" />
            </div>
          </div>

          {/* Next actions */}
          <div>
            <p className="text-[11px] font-[500] text-[#1A1917] mb-0.5">Next actions</p>
            <p className="text-[11px] text-[#b0a89e] mb-3">Real production steps for this piece. Ticking one doesn't move the piece — that's your call.</p>
            {nextActions.length > 0 && (
              <ul className="space-y-1.5 mb-3">
                {nextActions.map(a => (
                  <li key={a.id} className="flex items-start gap-2">
                    <button type="button" onClick={() => toggleNA(a.id)}
                      className={`mt-0.5 w-4 h-4 rounded border shrink-0 flex items-center justify-center transition-colors ${a.done ? "bg-[#2D6A4F] border-[#2D6A4F]" : "border-[#EDEBE6]"}`}>
                      {a.done && <svg width="8" height="8" viewBox="0 0 8 8" fill="none" stroke="white" strokeWidth="1.5"><path d="M1.5 4l2 2 3-3"/></svg>}
                    </button>
                    <span className={`text-xs flex-1 ${a.done ? "line-through text-[#b0a89e]" : "text-[#1A1917]"}`}>{a.text}</span>
                    {a.dueDate && <span className="text-[10px] text-[#b0a89e] shrink-0">{a.dueDate}</span>}
                  </li>
                ))}
              </ul>
            )}
            <div className="flex gap-2">
              <input value={naText} onChange={e => setNaText(e.target.value)}
                placeholder="Film the lines, edit, schedule…"
                className="flex-1 border border-[#EDEBE6] rounded-xl px-3 py-2 text-xs text-[#1A1917] placeholder:text-[#b0a89e] focus:outline-none focus:border-[#C8B89A]/60" />
              <input type="date" value={naDate} onChange={e => setNaDate(e.target.value)}
                className="border border-[#EDEBE6] rounded-xl px-3 py-2 text-xs text-[#1A1917] focus:outline-none focus:border-[#C8B89A]/60" />
              <button type="button" onClick={addNextAction}
                className="px-3 py-2 rounded-xl border border-[#EDEBE6] text-xs text-[#7a7268] hover:border-[#C8B89A] hover:text-[#1A1917] transition-colors">
                Add
              </button>
            </div>
          </div>

          {/* Footer buttons */}
          <div className="flex items-center justify-between pt-2 border-t border-[#EDEBE6]">
            <div className="flex gap-2">
              <button type="submit"
                className="px-4 py-2.5 rounded-xl bg-[#1A1917] text-white text-xs tracking-[0.08em] hover:bg-[#2C2520] transition-colors">
                Save
              </button>
              <button type="button" onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-[#EDEBE6] text-xs text-[#7a7268] hover:border-[#C8B89A] transition-colors">
                Cancel
              </button>
            </div>
            {!isNew && (
              <button type="button" onClick={handleDelete}
                className="px-4 py-2.5 rounded-xl border border-[#EDEBE6] text-xs text-[#9B2335] hover:border-[#9B2335]/30 transition-colors">
                Delete
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Idea bank ───────────────────────────────────────────────────────────────

function IdeaBank({ ideas }: { ideas: Idea[] }) {
  const [, startT] = useTransition();
  const ref = useRef<HTMLFormElement>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    if (!(fd.get("idea") as string)?.trim()) return;
    startT(async () => { await saveContentIdea(fd); ref.current?.reset(); });
  }

  return (
    <div className="mt-12">
      <div className="mb-4">
        <h2 className="text-[10px] tracking-[0.18em] uppercase text-[#b0a89e]">Idea bank</h2>
        <p className="text-xs text-[#7a7268] mt-0.5">Jot down any content ideas so they don't disappear.</p>
      </div>

      <form ref={ref} onSubmit={handleSubmit} className="flex gap-2 mb-5">
        <input name="idea" placeholder="A topic, hook, or idea you don't want to forget…"
          className="flex-1 border border-[#EDEBE6] rounded-xl px-4 py-2.5 text-sm text-[#1A1917] placeholder:text-[#b0a89e] focus:outline-none focus:border-[#C8B89A]/60" />
        <select name="format" className="border border-[#EDEBE6] rounded-xl px-3 py-2.5 text-sm text-[#1A1917] focus:outline-none focus:border-[#C8B89A]/60 bg-white">
          <option value="">Any format</option>
          <option value="reel">Reel</option>
          <option value="carousel">Carousel</option>
          <option value="story_sequence">Story sequence</option>
          <option value="talking_head">Talking Head</option>
          <option value="picture">Static</option>
        </select>
        <button type="submit"
          className="px-4 py-2.5 rounded-xl bg-[#1A1917] text-white text-xs tracking-[0.08em] hover:bg-[#2C2520] transition-colors whitespace-nowrap">
          Save idea
        </button>
      </form>

      {ideas.length === 0 ? (
        <p className="text-xs text-[#b0a89e] py-4">No ideas saved yet.</p>
      ) : (
        <div className="rounded-2xl border border-[#EDEBE6] divide-y divide-[#EDEBE6]">
          {ideas.map(idea => (
            <div key={idea.id} className="flex items-center gap-3 px-4 py-3">
              {idea.format && <Dot color={formatColor(idea.format)} />}
              <p className="flex-1 text-sm text-[#1A1917]">{idea.idea}</p>
              {idea.format && <span className="text-[10px] text-[#b0a89e]">{formatLabel(idea.format)}</span>}
              <button onClick={() => startT(() => deleteContentIdea(idea.id))}
                className="text-[#b0a89e] hover:text-[#9B2335] transition-colors text-xs ml-2">×</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Main board ──────────────────────────────────────────────────────────────

export function ContentPipelineBoard({ pieces, ideas, igHandle }: { pieces: Piece[]; ideas: Idea[]; igHandle: string }) {
  const [filter, setFilter] = useState("all");
  const [modalPiece, setModalPiece] = useState<Piece | null | undefined>(undefined);

  const filtered = filter === "all" ? pieces : pieces.filter(p => p.contentType === filter);

  const byStage = (stage: string) =>
    filtered.filter(p => {
      if (stage === "scheduled") return p.productionStage === "scheduled" || p.productionStage === "posted";
      return p.productionStage === stage;
    });

  return (
    <div>
      {/* Filter bar */}
      <div className="flex items-center gap-2 flex-wrap mb-6">
        {FORMAT_TYPES.map(ft => (
          <button key={ft.key} onClick={() => setFilter(ft.key)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs transition-colors ${
              filter === ft.key
                ? "border-[#1A1917] bg-[#1A1917] text-white"
                : "border-[#EDEBE6] text-[#7a7268] hover:border-[#C8B89A]"
            }`}>
            {ft.color && <Dot color={ft.color} />}
            {ft.label}
          </button>
        ))}
        <button onClick={() => setModalPiece(null)}
          className="ml-auto px-4 py-1.5 rounded-full bg-[#1A1917] text-white text-xs tracking-[0.08em] hover:bg-[#2C2520] transition-colors whitespace-nowrap">
          + New piece
        </button>
      </div>

      <p className="text-xs text-[#b0a89e] mb-5">
        Tap the arrow to move a piece to the next stage. Open a card to edit the full plan.
      </p>

      {/* Kanban columns */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {DISPLAY_STAGES.map(stage => {
          const cards = byStage(stage.key);
          return (
            <div key={stage.key} className="min-h-[200px]">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-[9px] tracking-[0.2em] uppercase text-[#b0a89e]">{stage.label}</h3>
                <span className="text-[9px] text-[#b0a89e] tabular-nums">{cards.length}</span>
              </div>
              <div className="space-y-3">
                {cards.map(p => (
                  <PieceCard key={p.id} piece={p} igHandle={igHandle} onOpen={() => setModalPiece(p)} />
                ))}
                {cards.length === 0 && (
                  <div className="rounded-xl border border-dashed border-[#EDEBE6] p-4 text-center">
                    <p className="text-[11px] text-[#b0a89e]">Nothing here</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Idea bank */}
      <IdeaBank ideas={ideas} />

      {/* Modal */}
      {modalPiece !== undefined && (
        <PieceModal
          piece={modalPiece}
          igHandle={igHandle}
          onClose={() => setModalPiece(undefined)}
        />
      )}
    </div>
  );
}
