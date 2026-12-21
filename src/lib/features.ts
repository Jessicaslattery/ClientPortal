// Portal sections a client can see. Keys are stored in ClientProfile.hiddenTabs when switched off.
export const FEATURE_GROUPS = [
  {
    id: "consulting",
    title: "Consulting",
    note: "Business consulting sections",
    items: [
      { key: "health", label: "Business Health", desc: "Weekly scorecards and check-ins" },
      { key: "goals", label: "Goals", desc: "Goal tracking and progress" },
      { key: "roadmap", label: "Roadmap", desc: "Phase-by-phase business roadmap" },
      { key: "session-notes", label: "Session Notes", desc: "Notes from your sessions together" },
      { key: "meetings", label: "Meetings", desc: "Upcoming and past calls" },
      { key: "check-in", label: "Check-in", desc: "Weekly check-in form" },
    ],
  },
  {
    id: "socials",
    title: "Socials Strategy",
    note: "Included for every client, consulting or socials-only",
    items: [
      { key: "content-calendar", label: "Content Calendar", desc: "Content planning calendar" },
      { key: "social-strategy", label: "Social Strategy", desc: "Post plan, story plan, audit and analytics" },
    ],
  },
  {
    id: "both",
    title: "Both",
    note: "Used across consulting and socials",
    items: [
      { key: "tasks", label: "Tasks", desc: "Action items and to-dos" },
      { key: "messages", label: "Messages", desc: "Direct messaging with you" },
    ],
  },
] as const;

export const ALL_FEATURE_KEYS: string[] = FEATURE_GROUPS.flatMap((g) => g.items.map((i) => i.key));
export const CONSULTING_FEATURE_KEYS: string[] = FEATURE_GROUPS[0].items.map((i) => i.key);
