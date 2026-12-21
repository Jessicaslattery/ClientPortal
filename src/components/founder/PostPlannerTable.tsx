"use client";

import { useState, useTransition, useRef, useEffect } from "react";
import {
  plannerAddPostAction,
  plannerUpdatePostAction,
  plannerDeletePostAction,
} from "@/app/(founder)/social-planning/[clientId]/planner-actions";

type Post = {
  id: string;
  postDate: string;
  contentType: string;
  funnel: string;
  topic: string;
  hook: string;
  inspirationLink: string | null;
  pillarTag: string | null;
  status: string;
};

const TYPE_OPTIONS = ["reel", "carousel", "picture", "story"] as const;
const FUNNEL_OPTIONS = ["top", "middle", "bottom"] as const;
const STATUS_OPTIONS = ["todo", "working_on_it", "complete"] as const;

const TYPE_LABELS: Record<string, string> = { reel: "Reel", carousel: "Carousel", picture: "Picture", story: "Story" };
const FUNNEL_LABELS: Record<string, string> = { top: "TOF", middle: "MOF", bottom: "BOF" };
const STATUS_LABELS: Record<string, string> = { todo: "Not Started", working_on_it: "In Progress", complete: "Done" };

const TYPE_COLORS: Record<string, string> = {
  reel: "bg-[#2D6A4F] text-white",
  carousel: "#F59E0B text-white",
  picture: "bg-[#B7791F] text-white",
  story: "bg-[#9B7DB8] text-white",
};

const TYPE_BG: Record<string, string> = {
  reel: "bg-[#2D6A4F]",
  carousel: "bg-[#F59E0B]",
  picture: "bg-[#B7791F]",
  story: "bg-[#9B7DB8]",
};

const FUNNEL_BG: Record<string, string> = {
  top: "bg-[#2D6A4F]",
  middle: "bg-[#F59E0B]",
  bottom: "bg-[#9B2335]",
};

const STATUS_BG: Record<string, string> = {
  todo: "bg-[#EDEBE6] text-[#7a7268]",
  working_on_it: "bg-[#F59E0B]/20 text-[#B7791F]",
  complete: "bg-[#2D6A4F]/15 text-[#2D6A4F]",
};

function dayLabel(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short" });
}

function TextCell({
  value,
  placeholder,
  onSave,
  className = "",
}: {
  value: string;
  placeholder?: string;
  onSave: (v: string) => void;
  className?: string;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => { if (editing) ref.current?.focus(); }, [editing]);
  useEffect(() => { if (!editing) setDraft(value); }, [value, editing]);

  function commit() {
    onSave(draft.trim());
    setEditing(false);
  }

  if (!editing) {
    return (
      <span
        className={`block cursor-text hover:bg-[#F5F2ED] rounded px-1 py-0.5 min-h-[22px] transition-colors ${className}`}
        onClick={() => { setDraft(value); setEditing(true); }}
      >
        {value || <span className="text-[#C8B89A] text-[11px] italic">{placeholder}</span>}
      </span>
    );
  }

  return (
    <input
      ref={ref}
      type="text"
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => { if (e.key === "Enter") commit(); if (e.key === "Escape") { setEditing(false); setDraft(value); } }}
      className={`w-full bg-[#F5F2ED] border border-[#C8B89A]/50 rounded px-1 py-0.5 focus:outline-none focus:border-[#C8B89A] ${className}`}
    />
  );
}

function PostRow({
  post,
  clientProfileId,
  onDelete,
}: {
  post: Post;
  clientProfileId: string;
  onDelete: (id: string) => void;
}) {
  const [, startTransition] = useTransition();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  function update(fields: Parameters<typeof plannerUpdatePostAction>[2]) {
    startTransition(() => plannerUpdatePostAction(post.id, clientProfileId, fields));
  }

  function handleDelete() {
    if (!showDeleteConfirm) { setShowDeleteConfirm(true); return; }
    startTransition(() => plannerDeletePostAction(post.id, clientProfileId));
    onDelete(post.id);
  }

  const dateVal = new Date(post.postDate).toISOString().slice(0, 10);

  return (
    <tr className="group border-b border-[#EDEBE6] hover:bg-[#FDFCF9] transition-colors">
      {/* Date */}
      <td className="px-3 py-2.5 text-xs text-[#1A1917] whitespace-nowrap w-[120px]">
        <input
          type="date"
          defaultValue={dateVal}
          onBlur={(e) => { if (e.target.value && e.target.value !== dateVal) update({ postDate: e.target.value }); }}
          className="bg-transparent border-none text-xs text-[#1A1917] focus:outline-none focus:bg-[#F5F2ED] rounded px-1 py-0.5 w-[110px] cursor-pointer"
        />
      </td>

      {/* Type */}
      <td className="px-3 py-2.5 w-[110px]">
        <div className="relative">
          <select
            value={post.contentType}
            onChange={(e) => update({ contentType: e.target.value })}
            className="appearance-none bg-transparent border-none text-[10px] font-[500] tracking-[0.08em] focus:outline-none cursor-pointer w-full"
            style={{ color: "inherit" }}
          >
            {TYPE_OPTIONS.map((t) => (
              <option key={t} value={t}>{TYPE_LABELS[t]}</option>
            ))}
          </select>
          <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-[500] text-white tracking-[0.06em] pointer-events-none absolute inset-0 flex items-center justify-center ${TYPE_BG[post.contentType] ?? "bg-[#7a7268]"}`}>
            {TYPE_LABELS[post.contentType] ?? post.contentType}
          </span>
          <select
            value={post.contentType}
            onChange={(e) => update({ contentType: e.target.value })}
            className="absolute inset-0 opacity-0 cursor-pointer w-full"
          >
            {TYPE_OPTIONS.map((t) => (
              <option key={t} value={t}>{TYPE_LABELS[t]}</option>
            ))}
          </select>
        </div>
      </td>

      {/* Topic */}
      <td className="px-3 py-2.5 text-xs text-[#1A1917] min-w-[160px]">
        <TextCell value={post.topic} placeholder="Add topic…" onSave={(v) => update({ topic: v })} />
      </td>

      {/* Hook */}
      <td className="px-3 py-2.5 text-xs text-[#1A1917] min-w-[160px]">
        <TextCell value={post.hook} placeholder="Add hook…" onSave={(v) => update({ hook: v })} />
      </td>

      {/* Inspo Link */}
      <td className="px-3 py-2.5 w-[120px]">
        {post.inspirationLink ? (
          <div className="flex items-center gap-1">
            <a
              href={post.inspirationLink}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] text-[#8C735A] hover:underline truncate max-w-[80px]"
              title={post.inspirationLink}
            >
              Inspo ↗
            </a>
            <button
              onClick={() => update({ inspirationLink: null })}
              className="text-[#C8B89A] hover:text-[#9B2335] text-[10px] opacity-0 group-hover:opacity-100 transition-opacity"
              title="Remove link"
            >×</button>
          </div>
        ) : (
          <TextCell
            value=""
            placeholder="Paste link…"
            onSave={(v) => { if (v) update({ inspirationLink: v }); }}
            className="text-[11px] text-[#8C735A]"
          />
        )}
      </td>

      {/* Purpose / Pillar */}
      <td className="px-3 py-2.5 text-xs text-[#1A1917] min-w-[120px]">
        <TextCell value={post.pillarTag ?? ""} placeholder="Purpose…" onSave={(v) => update({ pillarTag: v })} />
      </td>

      {/* Funnel */}
      <td className="px-3 py-2.5 w-[80px]">
        <div className="relative">
          <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-[500] text-white tracking-[0.06em] ${FUNNEL_BG[post.funnel] ?? "bg-[#7a7268]"}`}>
            {FUNNEL_LABELS[post.funnel] ?? post.funnel}
          </span>
          <select
            value={post.funnel}
            onChange={(e) => update({ funnel: e.target.value })}
            className="absolute inset-0 opacity-0 cursor-pointer w-full"
          >
            {FUNNEL_OPTIONS.map((f) => (
              <option key={f} value={f}>{FUNNEL_LABELS[f]}</option>
            ))}
          </select>
        </div>
      </td>

      {/* Status */}
      <td className="px-3 py-2.5 w-[120px]">
        <div className="relative">
          <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-[500] tracking-[0.04em] ${STATUS_BG[post.status] ?? "bg-[#EDEBE6] text-[#7a7268]"}`}>
            {STATUS_LABELS[post.status] ?? post.status}
          </span>
          <select
            value={post.status}
            onChange={(e) => update({ status: e.target.value })}
            className="absolute inset-0 opacity-0 cursor-pointer w-full"
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>{STATUS_LABELS[s]}</option>
            ))}
          </select>
        </div>
      </td>

      {/* Delete */}
      <td className="px-3 py-2.5 w-[60px]">
        <button
          onClick={handleDelete}
          className={`text-[11px] transition-colors opacity-0 group-hover:opacity-100 ${showDeleteConfirm ? "text-[#9B2335]" : "text-[#C8B89A] hover:text-[#9B2335]"}`}
          title={showDeleteConfirm ? "Click again to confirm" : "Delete post"}
          onBlur={() => setShowDeleteConfirm(false)}
        >
          {showDeleteConfirm ? "Sure?" : "✕"}
        </button>
      </td>
    </tr>
  );
}

export function PostPlannerTable({
  initialPosts,
  clientProfileId,
  month,
}: {
  initialPosts: Post[];
  clientProfileId: string;
  month: string;
}) {
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [adding, setAdding] = useState(false);
  const [, startTransition] = useTransition();

  function handleAddRow() {
    if (adding) return;
    setAdding(true);
    const [year, m] = month.split("-").map(Number);
    const today = new Date();
    const postDate = today.getMonth() + 1 === m && today.getFullYear() === year
      ? today.toISOString().slice(0, 10)
      : `${month}-01`;

    startTransition(async () => {
      const result = await plannerAddPostAction(clientProfileId, postDate, month);
      if ("id" in result) {
        setPosts((prev) => [
          ...prev,
          {
            id: result.id,
            postDate: `${postDate}T00:00:00.000Z`,
            contentType: "reel",
            funnel: "top",
            topic: "",
            hook: "",
            inspirationLink: null,
            pillarTag: null,
            status: "todo",
          },
        ]);
      }
      setAdding(false);
    });
  }

  function handleDelete(id: string) {
    setPosts((prev) => prev.filter((p) => p.id !== id));
  }

  return (
    <div>
      <div className="overflow-x-auto rounded-2xl border border-[#EDEBE6]">
        <table className="w-full text-left border-collapse min-w-[900px]">
          <thead>
            <tr className="border-b border-[#EDEBE6] bg-[#FAFAF8]">
              {["Date", "Type", "Topic", "Hook", "Inspo", "Purpose", "Funnel", "Status", ""].map((h) => (
                <th key={h} className="px-3 py-2.5 text-[9px] tracking-[0.14em] uppercase text-[#b0a89e] font-[400] whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {posts.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-6 py-10 text-center text-sm text-[#7a7268]">
                  No posts yet. Add your first one below.
                </td>
              </tr>
            ) : (
              posts.map((post) => (
                <PostRow
                  key={post.id}
                  post={post}
                  clientProfileId={clientProfileId}
                  onDelete={handleDelete}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      <button
        onClick={handleAddRow}
        disabled={adding}
        className="mt-3 flex items-center gap-2 px-4 py-2 rounded-xl border border-dashed border-[#C8B89A]/50 text-[11px] text-[#8C735A] hover:border-[#C8B89A] hover:text-[#1A1917] transition-colors disabled:opacity-40"
      >
        <span className="text-base leading-none">+</span>
        {adding ? "Adding…" : "Add post"}
      </button>
    </div>
  );
}
