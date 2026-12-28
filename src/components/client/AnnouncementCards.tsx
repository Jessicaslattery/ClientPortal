"use client";

import { useState } from "react";
import { dismissAnnouncementAction, replyToAnnouncementAction } from "@/app/announcement-actions";

type A = { id: string; title: string; body: string; publishedAt: string };

export function AnnouncementCards({ items }: { items: A[] }) {
  const [list, setList] = useState(items);
  const [replying, setReplying] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [sent, setSent] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (list.length === 0) return null;

  function clear(id: string) {
    setList((l) => l.filter((a) => a.id !== id));
    void dismissAnnouncementAction(id);
  }
  async function send(id: string) {
    if (!text.trim()) return;
    setBusy(true);
    await replyToAnnouncementAction(id, text);
    setBusy(false);
    setText("");
    setReplying(null);
    setSent(id);
    setTimeout(() => setSent((s) => (s === id ? null : s)), 4000);
  }

  return (
    <div className="space-y-3">
      <p className="text-[9px] tracking-[0.22em] uppercase text-[#7B746B]">From Pivot Co</p>
      {list.map((a) => (
        <div key={a.id} className="border border-[#C8B89A]/40 rounded-xl bg-[#FDFCF9] px-5 py-4">
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm font-medium text-[#1A1917] mb-1">{a.title}</p>
            <button onClick={() => clear(a.id)} className="shrink-0 px-3 py-1 rounded-lg bg-[#1A1917] text-[#FAFAF8] text-[11px]">✓ Got it</button>
          </div>
          <p className="text-xs text-[#7B746B] leading-5 whitespace-pre-wrap">{a.body}</p>
          <div className="flex items-center gap-4 mt-3">
            <p className="text-[10px] text-[#b0a89e]">{new Date(a.publishedAt).toLocaleDateString("en-AU", { day: "numeric", month: "long" })}</p>
            {replying !== a.id && (
              <button onClick={() => { setReplying(a.id); setText(""); }} className="text-[11px] text-[#8C735A] hover:underline">Reply</button>
            )}
            {sent === a.id && <span className="text-[11px] text-[#2D6A4F]">Sent to Jess</span>}
          </div>
          {replying === a.id && (
            <div className="mt-3 flex flex-col gap-2">
              <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} placeholder="Write your reply" className="w-full rounded-xl border border-[#EDEBE6] bg-white px-3 py-2 text-sm" />
              <div className="flex gap-2">
                <button onClick={() => send(a.id)} disabled={busy || !text.trim()} className="px-4 py-1.5 rounded-xl bg-[#1A1917] text-[#FAFAF8] text-xs disabled:opacity-40">{busy ? "Sending..." : "Send"}</button>
                <button onClick={() => setReplying(null)} className="px-3 py-1.5 text-xs text-[#7a7268]">Cancel</button>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
