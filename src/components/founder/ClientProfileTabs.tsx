"use client";

import { useState, type ReactNode } from "react";

type Tab = {
  key: string;
  label: string;
  content: ReactNode;
  alert?: boolean;
};

type Props = {
  tabs: Tab[];
  defaultTab?: string;
};

export function ClientProfileTabs({ tabs, defaultTab }: Props) {
  const [activeTab, setActiveTab] = useState(defaultTab ?? tabs[0]?.key ?? "");

  const active = tabs.find((t) => t.key === activeTab) ?? tabs[0];

  return (
    <div>
      <div className="flex items-center gap-1 border-b border-[#EDEBE6] mb-8 overflow-x-auto">
        {tabs.map(({ key, label, alert }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`relative px-5 py-3 text-xs tracking-[0.1em] transition-colors whitespace-nowrap shrink-0 ${
              activeTab === key
                ? "text-[#1A1917] border-b-2 border-[#C8B89A] -mb-px"
                : "text-[#b0a89e] hover:text-[#7a7268]"
            }`}
          >
            {label}
            {alert && (
              <span className="ml-2 inline-flex items-center justify-center w-1.5 h-1.5 rounded-full bg-[#C8B89A]" />
            )}
          </button>
        ))}
      </div>
      {active?.content}
    </div>
  );
}
