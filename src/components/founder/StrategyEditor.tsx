"use client";

import { useState, useTransition, useRef } from "react";
import {
  saveStrategyAction,
  publishStrategyAction,
  unpublishStrategyAction,
  saveClientProfileFieldsAction,
} from "@/app/(founder)/social-planning/[clientId]/strategy-actions";

type Plan = {
  id: string;
  status: string;
  publishedAt: string | null;
  contentPillars: string | null;
  brandVoiceNotes: string | null;
  storyOutlines: string | null;
  dailyPostingGuide: string | null;
  socialAudit: string | null;
  analyticReport: string | null;
  businessAudit: string | null;
  competitorAudit: string | null;
};

const STRATEGY_SECTIONS = [
  {
    key: "contentPillars" as const,
    label: "Content Pillars",
    group: "strategy",
    placeholder: "Define the 3–5 content pillars for this month. What topics will anchor the strategy?\n\nExample:\nPILLAR 1: The Work (40%) — behind-the-scenes, process, finished work\nPILLAR 2: The Founder Lens (30%) — perspective, educational, positioning\nPILLAR 3: Social Proof (20%) — client results, testimonials\nPILLAR 4: Inspiration (10%) — curated, what's influencing creative direction",
  },
  {
    key: "brandVoiceNotes" as const,
    label: "Brand Voice",
    group: "strategy",
    placeholder: "How does this client's brand speak? Tone, language, what to avoid.\n\nExample:\nConfident without being loud. Visual and precise. Warm but not casual. Never uses urgency tactics. Avoids words like 'amazing', 'stunning', 'incredible'.",
  },
  {
    key: "storyOutlines" as const,
    label: "Story Outlines",
    group: "strategy",
    placeholder: "Week-by-week story ideas. Keep them short — single frames with clear intent.\n\nExample:\nWEEK 1\nMon: Morning setup from today's shoot\nTue: Poll — what do you think makes a photo feel premium?\nWed: Quote from client feedback\n...",
  },
  {
    key: "dailyPostingGuide" as const,
    label: "Posting Guide",
    group: "strategy",
    placeholder: "Rhythm, caption tone, hashtag approach, what to avoid this month.\n\nExample:\nGrid: 3x per week (Mon/Wed/Fri)\nStories: Daily, 3–5 frames\nReels: 1x per week (Thursday)\n\nCaption tone: short sentences, no urgency language\nHashtags: max 5, always in first comment",
  },
  {
    key: "socialAudit" as const,
    label: "Last Month Audit",
    group: "strategy",
    placeholder: "What worked, what didn't, follower growth, top post, key insight.\n\nExample:\nTop post: the overhead flat lay — 847 impressions, 12 saves, 4 enquiry DMs\nWhat worked: process content\nWhat didn't: motivational quote reposts — off-brand\nGrowth: +47 followers\nEnquiry quality: 2 of 3 converted",
  },
  {
    key: "analyticReport" as const,
    label: "Analytic Report",
    group: "insights",
    placeholder: "Monthly analytics summary: reach, engagement rate, follower growth, top-performing content, conversion highlights.\n\nExample:\nTotal reach: 42,100 (+18% MoM)\nEngagement rate: 2.1% (industry avg: 1.4%)\nFollowers: 3,247 (+142)\nTop post: Transformation reel — 8,400 reach, 4.3% ER\nStory views avg: 410\nLink clicks: 184",
  },
  {
    key: "businessAudit" as const,
    label: "Business Audit",
    group: "insights",
    placeholder: "Overall business health from a social lens: revenue from social, lead quality, what social is contributing.\n\nExample:\nSocial-attributed leads this month: 6\nConverted: 2 → $4,200\nTop lead source: Instagram DMs (organic reel traffic)\nRepeat enquiries: 1 from Google → found via Instagram first\nOpportunities: add link-in-bio booking CTA",
  },
  {
    key: "competitorAudit" as const,
    label: "Competitor Audit",
    group: "insights",
    placeholder: "What are competitors doing? Gaps, opportunities, differentiation notes.\n\nExample:\nCompetitor A: Heavy reels, 3x/week, mostly repurposed TikTok. Weak captions, no brand voice.\nCompetitor B: Heavy carousel, educational. Strong saves but low reach — not reaching new audiences.\nOpportunity: We're the only brand with strong POV content. Double down on opinion pieces.",
  },
];

const PROFILE_SECTIONS = [
  {
    key: "brandProfile" as const,
    label: "Brand Profile",
    placeholder: "Describe the client's brand identity: visual style, values, target audience, unique positioning.\n\nExample:\nAudience: Female founders, 28–42, service-based businesses\nAesthetic: Clean, earthy, minimal\nTone: Confident, grounded, educational\nPositioning: Premium strategist, not a content mill\nColors: Warm neutrals, cream, charcoal\nFonts: Serif headings, clean body text",
  },
  {
    key: "socialGoals" as const,
    label: "Social Goals",
    placeholder: "Define measurable goals for this client's social strategy.\n\nExample:\nQ4 2026 Goals:\n• Reach 5,000 followers by December\n• Maintain 2%+ engagement rate\n• Generate 8+ qualified leads/month from social\n• Build 500 email list from social traffic\n• Launch one viral reel per month (10k+ reach)",
  },
];

function AutosizeTextarea({
  value,
  onChange,
  placeholder,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  disabled: boolean;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);

  function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    onChange(e.target.value);
    if (ref.current) {
      ref.current.style.height = "auto";
      ref.current.style.height = ref.current.scrollHeight + "px";
    }
  }

  return (
    <textarea
      ref={ref}
      value={value}
      onChange={handleChange}
      placeholder={placeholder}
      disabled={disabled}
      rows={6}
      className="w-full bg-transparent text-sm text-[#1A1917] placeholder:text-[#b0a89e]/60 leading-7 resize-none focus:outline-none disabled:opacity-60"
      style={{ minHeight: "120px", overflow: "hidden" }}
      onFocus={() => {
        if (ref.current) {
          ref.current.style.height = "auto";
          ref.current.style.height = ref.current.scrollHeight + "px";
        }
      }}
    />
  );
}

export function StrategyEditor({
  clientProfileId,
  monthNumber,
  year,
  monthLabel,
  initialPlan,
  initialBrandProfile,
  initialSocialGoals,
}: {
  clientProfileId: string;
  monthNumber: number;
  year: number;
  monthLabel: string;
  initialPlan: Plan | null;
  initialBrandProfile: string | null;
  initialSocialGoals: string | null;
}) {
  const [fields, setFields] = useState({
    contentPillars: initialPlan?.contentPillars ?? "",
    brandVoiceNotes: initialPlan?.brandVoiceNotes ?? "",
    storyOutlines: initialPlan?.storyOutlines ?? "",
    dailyPostingGuide: initialPlan?.dailyPostingGuide ?? "",
    socialAudit: initialPlan?.socialAudit ?? "",
    analyticReport: initialPlan?.analyticReport ?? "",
    businessAudit: initialPlan?.businessAudit ?? "",
    competitorAudit: initialPlan?.competitorAudit ?? "",
  });
  const [profileFields, setProfileFields] = useState({
    brandProfile: initialBrandProfile ?? "",
    socialGoals: initialSocialGoals ?? "",
  });
  const [status, setStatus] = useState(initialPlan?.status ?? "draft");
  const [saved, setSaved] = useState(false);
  const [saving, startSave] = useTransition();
  const [publishing, startPublish] = useTransition();
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [activeGroup, setActiveGroup] = useState<"strategy" | "insights" | "profile">("strategy");

  function handleChange(key: keyof typeof fields, value: string) {
    setFields((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      startSave(async () => {
        await saveStrategyAction(clientProfileId, monthNumber, year, { [key]: value });
        setSaved(true);
      });
    }, 1200);
  }

  function handleProfileChange(key: keyof typeof profileFields, value: string) {
    setProfileFields((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      startSave(async () => {
        await saveClientProfileFieldsAction(clientProfileId, { [key]: value });
        setSaved(true);
      });
    }, 1200);
  }

  function handlePublish() {
    startPublish(async () => {
      if (status === "published") {
        await unpublishStrategyAction(clientProfileId, monthNumber, year);
        setStatus("draft");
      } else {
        await saveStrategyAction(clientProfileId, monthNumber, year, fields);
        await publishStrategyAction(clientProfileId, monthNumber, year);
        setStatus("published");
      }
    });
  }

  const isPublished = status === "published";
  const strategySections = STRATEGY_SECTIONS.filter((s) => s.group === "strategy");
  const insightsSections = STRATEGY_SECTIONS.filter((s) => s.group === "insights");

  return (
    <div className="space-y-6">
      {/* Status bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className={`text-[10px] tracking-[0.14em] px-2.5 py-1 rounded-full ${
            isPublished
              ? "bg-[#EAF3DE] text-[#2D6A4F]"
              : "bg-[#F5F2ED] text-[#b0a89e]"
          }`}>
            {isPublished ? "Published to client" : "Draft"}
          </span>
          {saving && <span className="text-[10px] text-[#b0a89e]">Saving…</span>}
          {saved && !saving && <span className="text-[10px] text-[#b0a89e]">Saved</span>}
        </div>
        <button
          onClick={handlePublish}
          disabled={publishing}
          className={`px-5 py-2 rounded-xl text-xs tracking-[0.1em] transition-colors disabled:opacity-40 ${
            isPublished
              ? "border border-[#EDEBE6] text-[#7a7268] hover:border-[#b0a89e]"
              : "bg-[#1A1917] text-white hover:bg-[#2C2520]"
          }`}
        >
          {publishing ? "…" : isPublished ? "Unpublish" : "Publish to client"}
        </button>
      </div>

      {/* Group tabs */}
      <div className="flex gap-1 p-1 bg-[#F5F2ED] rounded-xl w-fit">
        {(["strategy", "insights", "profile"] as const).map((g) => (
          <button
            key={g}
            onClick={() => setActiveGroup(g)}
            className={`px-4 py-1.5 rounded-lg text-xs tracking-[0.08em] transition-colors capitalize ${
              activeGroup === g
                ? "bg-white text-[#1A1917] shadow-sm"
                : "text-[#7a7268] hover:text-[#1A1917]"
            }`}
          >
            {g === "strategy" ? "Strategy" : g === "insights" ? "Insights" : "Brand & Goals"}
          </button>
        ))}
      </div>

      {/* Strategy sections */}
      {activeGroup === "strategy" && strategySections.map((section) => (
        <div key={section.key} className="rounded-2xl border border-[#EDEBE6] bg-[#FFFFFF] overflow-hidden">
          <div className="px-5 pt-4 pb-2 border-b border-[#EDEBE6]/60">
            <p className="text-[10px] tracking-[0.16em] text-[#b0a89e]">{section.label.toUpperCase()}</p>
          </div>
          <div className="px-5 py-4">
            <AutosizeTextarea
              value={fields[section.key as keyof typeof fields]}
              onChange={(v) => handleChange(section.key as keyof typeof fields, v)}
              placeholder={section.placeholder}
              disabled={saving || publishing}
            />
          </div>
        </div>
      ))}

      {/* Insights sections */}
      {activeGroup === "insights" && insightsSections.map((section) => (
        <div key={section.key} className="rounded-2xl border border-[#EDEBE6] bg-[#FFFFFF] overflow-hidden">
          <div className="px-5 pt-4 pb-2 border-b border-[#EDEBE6]/60">
            <p className="text-[10px] tracking-[0.16em] text-[#b0a89e]">{section.label.toUpperCase()}</p>
          </div>
          <div className="px-5 py-4">
            <AutosizeTextarea
              value={fields[section.key as keyof typeof fields]}
              onChange={(v) => handleChange(section.key as keyof typeof fields, v)}
              placeholder={section.placeholder}
              disabled={saving || publishing}
            />
          </div>
        </div>
      ))}

      {/* Brand & Goals sections (permanent, not month-specific) */}
      {activeGroup === "profile" && (
        <>
          <p className="text-[11px] text-[#b0a89e]">These are saved to the client's profile — not month-specific. They appear in the client's Brand Profile and Goals sections.</p>
          {PROFILE_SECTIONS.map((section) => (
            <div key={section.key} className="rounded-2xl border border-[#EDEBE6] bg-[#FFFFFF] overflow-hidden">
              <div className="px-5 pt-4 pb-2 border-b border-[#EDEBE6]/60">
                <p className="text-[10px] tracking-[0.16em] text-[#b0a89e]">{section.label.toUpperCase()}</p>
              </div>
              <div className="px-5 py-4">
                <AutosizeTextarea
                  value={profileFields[section.key]}
                  onChange={(v) => handleProfileChange(section.key, v)}
                  placeholder={section.placeholder}
                  disabled={saving}
                />
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
