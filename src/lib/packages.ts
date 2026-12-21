// Package definitions are safe to import from client components (no database access here).
export type PackageType = "consulting" | "sms";
export type PackageDef = { name: string; type: PackageType };

export const PACKAGE_TYPE_LABEL: Record<PackageType, string> = {
  consulting: "Full portal (consulting plus all socials features)",
  sms: "Socials-only portal",
};

export const DEFAULT_PACKAGES: PackageDef[] = [
  { name: "Consulting Partnership", type: "consulting" },
  { name: "Socials Strategy", type: "sms" },
];
