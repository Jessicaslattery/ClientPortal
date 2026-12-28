// Package definitions are safe to import from client components (no database access here).
export type PackageType = "consulting" | "sms";
// socials: for a full-portal package, whether new clients get the Social Strategy section switched on.
// Left out means yes, so packages saved before this existed behave as they did.
export type PackageDef = { name: string; type: PackageType; socials?: boolean };

export const PACKAGE_TYPE_LABEL: Record<PackageType, string> = {
  consulting: "Full portal (consulting plus all socials features)",
  sms: "Socials-only portal",
};

export const DEFAULT_PACKAGES: PackageDef[] = [
  { name: "Consulting Partnership", type: "consulting", socials: false },
  { name: "Consulting + Socials", type: "consulting", socials: true },
  { name: "Socials Strategy", type: "sms" },
];
