"use client";

import { useState, useTransition } from "react";
import { setRoadmapPublishedAction } from "@/app/(founder)/clients/[id]/roadmap/actions";

export function RoadmapPublish({ clientId, published, exists }: { clientId: string; published: boolean; exists: boolean }) {
  const [on, setOn] = useState(published);
  const [pending, start] = useTransition();
  if (!exists) return <span className="text-xs text-[#b0a89e]">Save the roadmap first, then you can publish it.</span>;
  return (
    <div className="flex items-center gap-3">
      <span className={`text-xs ${on ? "text-[#2D6A4F]" : "text-[#9B2335]"}`}>{on ? "Published: the client can see and edit this" : "Not published: the client sees 'coming soon'"}</span>
      <button type="button" disabled={pending}
        onClick={() => { const n = !on; setOn(n); start(async () => { await setRoadmapPublishedAction(clientId, n); }); }}
        className="px-4 py-1.5 rounded-xl border border-[#1A1917] text-[#1A1917] text-xs disabled:opacity-50">
        {on ? "Unpublish" : "Publish to client"}
      </button>
    </div>
  );
}
