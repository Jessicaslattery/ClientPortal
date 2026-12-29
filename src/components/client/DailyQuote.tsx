"use client";

import { useEffect, useRef, useState } from "react";

const BG = "#F5F2ED";
const INK = "#1A1714";

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

// Draws the share image: quote at the top, logo at the bottom. Story sized (1080 x 1920).
async function makeImage(quote: string): Promise<Blob> {
  const W = 1080, H = 1920;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = INK; ctx.textAlign = "center"; ctx.textBaseline = "top";
  let size = 84;
  let lines: string[] = [];
  for (; size >= 52; size -= 4) {
    ctx.font = `300 ${size}px Georgia, 'Times New Roman', serif`;
    lines = wrap(ctx, quote, W - 220);
    if (lines.length <= 8) break;
  }
  const lh = size * 1.3;
  let y = 300;
  ctx.fillStyle = "#C8B89A"; ctx.fillRect(W / 2 - 40, 220, 80, 3);
  ctx.fillStyle = INK;
  for (const l of lines) { ctx.fillText(l, W / 2, y); y += lh; }
  const img = new Image();
  await new Promise<void>((res) => { img.onload = () => res(); img.onerror = () => res(); img.src = "/logo.svg"; });
  if (img.naturalWidth) {
    const lw = 360, lhgt = (lw * 230) / 420;
    ctx.drawImage(img, (W - lw) / 2, H - 200 - lhgt, lw, lhgt);
  }
  return await new Promise<Blob>((res) => c.toBlob((b) => res(b!), "image/png"));
}

export function DailyQuote({ quote, dateKey }: { quote: string; dateKey: string }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const seen = useRef(false);

  useEffect(() => {
    if (seen.current) return;
    seen.current = true;
    try {
      if (localStorage.getItem("pivot_quote_seen") !== dateKey) {
        setOpen(true);
        localStorage.setItem("pivot_quote_seen", dateKey);
      }
    } catch { /* private mode: skip the popup */ }
  }, [dateKey]);

  async function share() {
    setBusy(true); setNote("");
    try {
      const blob = await makeImage(quote);
      const file = new File([blob], "pivot-quote-of-the-day.png", { type: "image/png" });
      const nav = navigator as Navigator & { canShare?: (d: { files: File[] }) => boolean };
      if (nav.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: quote });
      } else {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob); a.download = "pivot-quote-of-the-day.png"; a.click();
        setNote("Saved to your device, ready to post.");
      }
    } catch { /* cancelled */ }
    setBusy(false);
  }

  const card = (
    <div className="relative rounded-3xl bg-[#F5F2ED] flex flex-col items-center text-center px-8 pt-12 pb-10 w-full aspect-[9/14] max-h-[78vh]">
      <span className="block w-10 h-px bg-[#C8B89A] mb-8" />
      <p className="font-[300] text-[#1A1714] text-[1.65rem] leading-[1.3] tracking-tight" style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>{quote}</p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.svg" alt="Pivot Co." className="mt-auto w-28" />
    </div>
  );

  return (
    <>
      <div className="rounded-3xl bg-[#F5F2ED] px-6 py-6 md:px-8 flex flex-wrap items-center gap-4 justify-between">
        <div className="min-w-0 flex-1">
          <p className="text-[9px] tracking-[0.2em] uppercase text-[#7a7268] mb-2">Today&apos;s quote</p>
          <p className="text-lg md:text-xl font-[300] text-[#1A1714] leading-snug" style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>{quote}</p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button onClick={() => setOpen(true)} className="px-4 py-2 rounded-full border border-[#1A1917] text-[#1A1917] text-[10px] tracking-[0.12em] uppercase">View</button>
          <button onClick={share} disabled={busy} className="px-4 py-2 rounded-full bg-[#1A1917] text-[#FAFAF8] text-[10px] tracking-[0.12em] uppercase disabled:opacity-50">Share</button>
        </div>
      </div>
      {note && !open && <p className="text-xs text-[#2D6A4F] -mt-6">{note}</p>}

      {open && (
        <div className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4" onClick={() => setOpen(false)}>
          <div className="w-full max-w-sm space-y-3" onClick={(e) => e.stopPropagation()}>
            {card}
            <div className="flex gap-3">
              <button onClick={share} disabled={busy} className="flex-1 py-3 rounded-full bg-[#1A1917] text-[#FAFAF8] text-[10px] tracking-[0.12em] uppercase disabled:opacity-50">{busy ? "Preparing..." : "Share"}</button>
              <button onClick={() => setOpen(false)} className="flex-1 py-3 rounded-full bg-white text-[#1A1917] text-[10px] tracking-[0.12em] uppercase">Close</button>
            </div>
            {note && <p className="text-xs text-white text-center">{note}</p>}
          </div>
        </div>
      )}
    </>
  );
}
