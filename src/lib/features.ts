// Portal sections a client can see. Keys are stored in ClientProfile.hiddenTabs when switched off.
export const FEATURE_GROUPS = [
  {
    id: "consulting",
    title: "Business (Consulting)",
    note: "The business consulting sections",
    items: [
      { key: "health", label: "Business Health", desc: "Weekly scorecards and check-ins" },
      { key: "roadmap", label: "Roadmap", desc: "Quarter by quarter business roadmap" },
      { key: "session-notes", label: "Session Notes", desc: "Notes from your sessions together" },
      { key: "meetings", label: "Meetings", desc: "Upcoming and past calls" },
    ],
  },
  {
    id: "socials",
    title: "Socials",
    note: "The social strategy sections",
    items: [
      { key: "social-strategy", label: "Social Strategy", desc: "Social plan, story outlines, account audit and Instagram analytics" },
    ],
  },
  {
    id: "both",
    title: "Everyone",
    note: "Same for every package",
    items: [
      { key: "goals", label: "Goals", desc: "Goal tracking and progress" },
      { key: "check-in", label: "Check-in", desc: "Weekly check-in form" },
      { key: "tasks", label: "Tasks", desc: "Action items and to-dos" },
      { key: "messages", label: "Messages", desc: "Direct messaging with you" },
    ],
  },
] as const;

export const ALL_FEATURE_KEYS: string[] = FEATURE_GROUPS.flatMap((g) => g.items.map((i) => i.key));
export const CONSULTING_FEATURE_KEYS: string[] = FEATURE_GROUPS[0].items.map((i) => i.key);
