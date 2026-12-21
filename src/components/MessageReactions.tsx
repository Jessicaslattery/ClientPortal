"use client";

import { useEffect, useRef, useState } from "react";

export type Reactions = Record<string, string[]>;

const QUICK = ["👍", "❤️", "😂", "😮", "😢", "🙏"];
const MORE = [
  "🔥", "👏", "🎉", "💯", "✅", "🙌", "😊", "😍", "🥰", "😘", "🤩", "😅",
  "😭", "🥹", "😬", "🤔", "🙈", "💪", "👀", "✨", "💖", "🤝", "😴", "😡",
];

/** Returns a new reactions object with `role`'s reaction to `emoji` switched on or off. */
export function applyToggle(reactions: Reactions | undefined, emoji: string, role: string): Reactions {
  const next: Reactions = { ...(reactions ?? {}) };
  const list = next[emoji] ?? [];
  if (list.includes(role)) {
    const rest = list.filter((r) => r !== role);
    if (rest.length === 0) delete next[emoji];
    else next[emoji] = rest;
  } else {
    next[emoji] = [...list, role];
  }
  return next;
}

/**
 * WhatsApp-style reactions around a message bubble:
 * hover (or press and hold on a phone) shows a smiley button, which opens a pill of quick
 * emojis with a "+" for more. Picked reactions appear under the bubble.
 */
export function ReactableMessage({
  children,
  reactions,
  myRole,
  align,
  disabled,
  onToggle,
}: {
  children: React.ReactNode;
  reactions?: Reactions;
  myRole: string;
  align: "left" | "right";
  disabled?: boolean;
  onToggle: (emoji: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [more, setMore] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (rootRef.current && e.target instanceof Node && rootRef.current.contains(e.target)) return;
      setOpen(false);
      setMore(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); setMore(false); }
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const pick = (emoji: string) => {
    onToggle(emoji);
    setOpen(false);
    setMore(false);
  };

  const startPress = () => {
    if (disabled) return;
    timer.current = setTimeout(() => setOpen(true), 450);
  };
  const cancelPress = () => {
    if (timer.current) clearTimeout(timer.current);
  };

  const right = align === "right";
  const entries = Object.entries(reactions ?? {}).filter(([, users]) => users.length > 0);

  return (
    <div ref={rootRef} className={`group relative flex flex-col gap-1 ${right ? "items-end" : "items-start"}`}>
      <div className={`flex items-center gap-2 ${right ? "flex-row-reverse" : "flex-row"}`}>
        <div
          onTouchStart={startPress}
          onTouchEnd={cancelPress}
          onTouchMove={cancelPress}
          onTouchCancel={cancelPress}
          style={{ WebkitTouchCallout: "none" }}
        >
          {children}
        </div>
        {!disabled && (
          <button
            type="button"
            aria-label="React to message"
            onClick={() => { setOpen((v) => !v); setMore(false); }}
            className={`shrink-0 w-7 h-7 rounded-full bg-white border border-[#EDEBE6] shadow-sm text-sm leading-none flex items-center justify-center text-[#7a7268] transition-opacity hover:bg-[#F5F3EF] ${
              open ? "opacity-100" : "opacity-0 group-hover:opacity-100 focus:opacity-100"
            }`}
          >
            ☺
          </button>
        )}
      </div>

      {open && (
        <div className={`absolute bottom-full mb-2 z-30 ${right ? "right-0" : "left-0"}`}>
          {!more ? (
            <div className="flex items-center gap-0.5 bg-white border border-[#EDEBE6] rounded-full shadow-lg px-2 py-1.5">
              {QUICK.map((e) => (
                <button key={e} type="button" onClick={() => pick(e)} className="text-2xl leading-none px-1 hover:scale-125 transition-transform">
                  {e}
                </button>
              ))}
              <button
                type="button"
                aria-label="More reactions"
                onClick={() => setMore(true)}
                className="ml-1 w-8 h-8 rounded-full bg-[#F5F3EF] text-[#7a7268] text-lg leading-none flex items-center justify-center hover:bg-[#EDEBE6]"
              >
                +
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-8 gap-1 bg-white border border-[#EDEBE6] rounded-2xl shadow-lg p-2 w-72 max-w-[85vw]">
              {MORE.map((e) => (
                <button key={e} type="button" onClick={() => pick(e)} className="text-xl leading-none p-1 rounded-lg hover:bg-[#F5F3EF]">
                  {e}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {entries.length > 0 && (
        <div className={`flex flex-wrap gap-1 ${right ? "justify-end" : "justify-start"}`}>
          {entries.map(([emoji, users]) => (
            <button
              key={emoji}
              type="button"
              disabled={disabled}
              onClick={() => onToggle(emoji)}
              className={`flex items-center gap-1 text-xs rounded-full px-2 py-0.5 border transition-colors ${
                users.includes(myRole)
                  ? "bg-[#C8B89A]/25 border-[#C8B89A]/50 text-[#8C735A]"
                  : "bg-[#F5F3EF] border-[#EDEBE6] text-[#7a7268]"
              }`}
            >
              <span>{emoji}</span>
              {users.length > 1 && <span>{users.length}</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
