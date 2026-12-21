"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { markStepSeenAction, markCallBookedAction } from "@/app/(client)/getting-started-actions";

export type StartStep = {
  step: number;
  title: string;
  desc: string;
  done: boolean;
  cta: string;
  href?: string;
  external?: boolean;
  kind: "link" | "seen1" | "seen2" | "booked";
  subs?: { id: string; title: string; mins: number; done: boolean; href: string }[];
};

function embedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    const h = u.hostname.replace(/^www\./, "");
    if (h === "youtu.be") return `https://www.youtube.com/embed/${u.pathname.slice(1)}`;
    if (h.endsWith("youtube.com")) {
      const id = u.searchParams.get("v") ?? (u.pathname.startsWith("/embed/") || u.pathname.startsWith("/shorts/") ? u.pathname.split("/")[2] : null);
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (h.endsWith("loom.com")) return url.replace("/share/", "/embed/");
    if (h === "vimeo.com") return `https://player.vimeo.com/video/${u.pathname.split("/").filter(Boolean)[0]}`;
    if (/\.(mp4|mov|webm)$/i.test(u.pathname)) return url;
  } catch {}
  return null;
}

function VideoPanel({ url, label }: { url?: string; label: string }) {
  if (!url) {
    return (
      <div className="mt-3 aspect-video w-full rounded-xl bg-[#F5F3EF] border border-dashed border-[#DDD5C8] flex flex-col items-center justify-center text-center px-4">
        <p className="text-sm text-[#7B746B]">{label} coming soon</p>
        <p className="text-xs text-[#b0a89e] mt-1">Jess will add this here shortly.</p>
      </div>
    );
  }
  const embed = embedUrl(url);
  if (embed && /\.(mp4|mov|webm)$/i.test(embed)) {
    return <video src={embed} controls className="mt-3 w-full rounded-xl bg-black aspect-video" />;
  }
  if (embed) {
    return <iframe src={embed} allowFullScreen className="mt-3 w-full aspect-video rounded-xl border-0" allow="fullscreen; picture-in-picture" />;
  }
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-xs px-3 py-1.5 rounded-lg bg-[#1A1917] text-white">
      Open {label.toLowerCase()} →
    </a>
  );
}

export function GettingStarted({ steps: serverSteps }: { steps: StartStep[] }) {
  const [pending] = useTransition();
  const [localDone, setLocalDone] = useState<number[]>([]);
  const steps = serverSteps.map((s) => (localDone.includes(s.step) ? { ...s, done: true } : s));
  const [open, setOpen] = useState<number | null>(null);
  const doneCount = steps.filter((s) => s.done).length;
  if (doneCount === steps.length) return null;
  const nextIdx = steps.findIndex((s) => !s.done);

  function act(s: StartStep) {
    setLocalDone((d) => [...d, s.step]); // tick straight away, save in the background
    if (s.kind === "seen1") void markStepSeenAction(1);
    if (s.kind === "seen2") void markStepSeenAction(2);
    if (s.kind === "booked") void markCallBookedAction();
  }

  return (
    <div className="border border-[#EDEBE6] rounded-xl p-6 bg-white/50">
      <div className="flex items-center justify-between mb-4">
        <p className="text-[9px] tracking-[0.22em] uppercase text-[#7B746B]">Getting started</p>
        <p className="text-[10px] text-[#b0a89e]">{doneCount} of {steps.length} done</p>
      </div>
      <div className="space-y-1">
        {steps.map((s, i) => {
          const isVideo = s.kind === "seen1" || s.kind === "seen2";
          const hasSubs = !!s.subs;
          const isOpen = open === s.step;
          return (
            <div key={s.step} className={`py-3 border-b border-[#F5F0E8] last:border-0 ${pending ? "opacity-60" : ""}`}>
              <div className="flex items-center gap-3">
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] shrink-0 ${s.done ? "bg-[#2D6A4F] text-white" : i === nextIdx ? "bg-[#1A1917] text-white" : "bg-[#EDEBE6] text-[#b0a89e]"}`}>
                  {s.done ? "✓" : s.step}
                </span>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm ${s.done ? "text-[#b0a89e] line-through" : "text-[#1A1917]"}`}>{s.title}</p>
                  {!s.done && <p className="text-xs text-[#7B746B] mt-0.5">{s.desc}</p>}
                </div>
                {hasSubs ? (
                  <button onClick={() => setOpen(isOpen ? null : s.step)} className="text-xs px-3 py-1.5 rounded-lg bg-[#1A1917] text-white shrink-0">
                    {isOpen ? "Close ▲" : `${s.subs!.filter((x) => x.done).length}/${s.subs!.length} done ▼`}
                  </button>
                ) : isVideo ? (
                  <button onClick={() => setOpen(isOpen ? null : s.step)} className="text-xs px-3 py-1.5 rounded-lg border border-[#EDEBE6] text-[#1A1917] shrink-0">
                    {isOpen ? "Close ▲" : s.done ? "Watch again ▼" : "Watch ▼"}
                  </button>
                ) : !s.done && (
                  <div className="flex items-center gap-2 shrink-0">
                    {s.href && s.external ? (
                      <a href={s.href} target="_blank" rel="noopener noreferrer" className="text-xs px-3 py-1.5 rounded-lg bg-[#1A1917] text-white">{s.cta}</a>
                    ) : s.href ? (
                      <Link href={s.href} className="text-xs px-3 py-1.5 rounded-lg bg-[#1A1917] text-white">{s.cta}</Link>
                    ) : null}
                    {s.kind === "booked" && (
                      <button onClick={() => act(s)} disabled={pending} className="text-xs px-3 py-1.5 rounded-lg border border-[#EDEBE6] text-[#1A1917]">
                        I&apos;ve booked it
                      </button>
                    )}
                  </div>
                )}
              </div>
              {hasSubs && isOpen && (
                <div className="ml-9 mt-3 space-y-1.5">
                  {s.subs!.map((x) => (
                    <Link key={x.id} href={x.href} className="flex items-center gap-3 rounded-xl border border-[#EDEBE6] px-3 py-2 hover:border-[#1A1917] transition-colors">
                      <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[8px] shrink-0 ${x.done ? "bg-[#2D6A4F] text-white" : "bg-[#EDEBE6] text-transparent"}`}>✓</span>
                      <span className={`flex-1 text-xs ${x.done ? "text-[#b0a89e]" : "text-[#1A1917]"}`}>{x.title}</span>
                      <span className="text-[10px] text-[#b0a89e]">{x.mins} min · {x.done ? "Edit" : "Start"}</span>
                    </Link>
                  ))}
                </div>
              )}
              {isVideo && isOpen && (
                <div className="ml-9">
                  <VideoPanel url={s.href} label={s.kind === "seen1" ? "Welcome video" : "App walkthrough"} />
                  {!s.done && (
                    <button onClick={() => act(s)} disabled={pending} className="mt-3 text-xs px-3 py-1.5 rounded-lg bg-[#1A1917] text-white">
                      I&apos;ve watched it
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
