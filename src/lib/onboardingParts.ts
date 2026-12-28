// The consulting onboarding questionnaire is split into short parts, each tickable on its own.
export type OnboardingPart = { id: string; title: string; blurb: string; mins: number };

export const ONBOARDING_PARTS: OnboardingPart[] = [
  { id: "about", title: "About you and how you work", blurb: "Contact details, your team and your working style.", mins: 5 },
  { id: "social", title: "Social media", blurb: "Your business at a glance, your ideal client, your current socials and brand voice.", mins: 20 },
  { id: "vision", title: "Vision, where you are now and numbers", blurb: "Where you want to be, where you are, and ballpark numbers.", mins: 10 },
  { id: "acquire", title: "Acquire: getting new clients", blurb: "How clients find you and how you turn them into sales.", mins: 5 },
  { id: "retain", title: "Retain: keeping clients", blurb: "How you keep clients and get them coming back.", mins: 5 },
  { id: "scale", title: "Scale: team, systems and tools", blurb: "What you run on today and what needs to change to grow.", mins: 5 },
  { id: "founder", title: "You as the founder", blurb: "How you work, and how you want Jess to show up for you.", mins: 10 },
];

// The Social media part only applies to clients whose package includes socials.
export const partsFor = (hasSocials: boolean) => ONBOARDING_PARTS.filter((p) => hasSocials || p.id !== "social");

export const partType = (id: string) => `consulting_onboarding_${id}`;
