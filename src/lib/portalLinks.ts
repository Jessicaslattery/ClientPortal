// One portal for everyone. Socials-only clients use the same menu and look, their pages just live under /social.
const SMS_HREF: Record<string, string> = {
  "/home": "/social/overview",
  "/messages": "/social/messages",
  "/check-in": "/social/check-in",
  "/tasks": "/social/tasks",
  "/goals": "/social/goals",
  "/social-plan": "/social/plan",
  "/social-plan#story-outlines": "/social/stories",
  "/ig-analytics": "/social/ig-analytics",
  "/social-audit": "/social/audit",
  "/ig-connect": "/social/ig-connect",
  "/account": "/social/account",
  "/progress": "/social/progress",
  "/my-ideas": "/social/ideas",
};

export const portalHref = (href: string, pkg: "sms" | "consulting") => (pkg === "sms" ? SMS_HREF[href] ?? href : href);
// Items that only exist for some packages are skipped for socials-only clients when they have no page there.
export const hasSmsPage = (href: string) => href in SMS_HREF;
