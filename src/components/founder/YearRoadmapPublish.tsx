"use client";

import { useState, useTransition } from "react";
import { setYearRoadmapPublishedAction } from "@/app/(founder)/clients/[id]/roadmap/year-actions";

export function YearRoadmapPublish({ clientId, published }: { clientId: string; published: boolean }) {
  const [on, setOn] = useState(published);
  const [pending, start] = useTransition();
  return (
    <div className="flex items-center gap-3">
      <span className={`text-xs ${on ? "text-[#2D6A4F]" : "text-[#9B2335]"}`}>{on ? "Published: the client can see and edit this" : "Not published: the client sees 'coming soon'"}</span>
      <button
        type="button"
        disabled={pending}
        onClick={() => { const next = !on; setOn(next); start(async () => { await setYearRoadmapPublishedAction(clientId, next); }); }}
        className="px-4 py-1.5 rounded-xl border border-[#1A1917] text-[#1A1917] text-xs disabled:opacity-50"
      >
        {on ? "Unpublish" : "Publish to client"}
      </button>
    </div>
  );
}
