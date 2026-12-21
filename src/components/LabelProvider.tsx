"use client";

import { setLabels } from "@/lib/labels";

export function LabelProvider({ labels, children }: { labels: Record<string, string>; children: React.ReactNode }) {
  setLabels(labels);
  return <>{children}</>;
}
