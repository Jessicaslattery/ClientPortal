"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/ui/Logo";
import { portalHref, hasSmsPage } from "@/lib/portalLinks";
import { clientLogoutAction } from "@/app/(client)/actions";

type NavItem = {
  label: string;
  href: string;
  icon: React.ReactNode;
  hasBadge?: boolean;
  consultingOnly?: boolean;
  smsOnly?: boolean;
  feature?: string;
};

type NavSection = {
  section: string;
  items: NavItem[];
  consultingOnly?: boolean;
};

const NAV_SECTIONS: NavSection[] = [
  {
    section: "Overview",
    items: [
      {
        label: "Home",
        href: "/home",
        icon: <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M1.5 6.5L7 2l5.5 4.5V12a.5.5 0 01-.5.5H9V9H5v3.5H2a.5.5 0 01-.5-.5V6.5z" /></svg>,
      },
      {
        label: "Messages",
        href: "/messages",
        hasBadge: true,
        icon: <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M12.5 2.5h-11a.5.5 0 00-.5.5v7a.5.5 0 00.5.5h2v2l3-2h6a.5.5 0 00.5-.5V3a.5.5 0 00-.5-.5z" /></svg>,
      },
      {
        label: "Check-in",
        href: "/check-in",
        icon: <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M3 7l3 3 5-5" /><circle cx="7" cy="7" r="5.5" /></svg>,
      },
      {
        label: "Tasks",
        href: "/tasks",
        icon: <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M2.5 4h9M2.5 7h9M2.5 10h5" /></svg>,
      },
      {
        label: "My Progress",
        href: "/progress",
        icon: <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M1.5 12.5h11M3 10V7M6 10V4M9 10V6M12 10V2.5" /></svg>,
      },
    ],
  },
  {
    section: "Business",
    consultingOnly: true,
    items: [
      {
        label: "Business Health",
        href: "/health",
        icon: <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M1 9l3-4 3 3 3-5 3 2" /><path d="M1 13h12" /></svg>,
        // consultingOnly via hiddenTabs system
      },
      {
        label: "Goals",
        href: "/goals",
        icon: <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2"><circle cx="7" cy="7" r="5.5" /><circle cx="7" cy="7" r="2.5" /></svg>,
      },
      {
        label: "Roadmap",
        href: "/roadmap",
        icon: <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M1 3.5h3l2 2h7M1 7h4l2 2h6M1 10.5h5l2-2" /></svg>,
      },
      {
        label: "Session Notes",
        href: "/session-notes",
        icon: <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M3 3.5h8M3 6.5h8M3 9.5h5" /><rect x="1" y="1.5" width="12" height="11" rx="0.5" /></svg>,
      },
    ],
  },
  {
    section: "Social",
    items: [
      {
        label: "Social Plan",
        href: "/social-plan",
        icon: <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2"><rect x="1.5" y="1.5" width="11" height="11" rx="1.5" /><path d="M4 5h6M4 7.5h6M4 10h4" /></svg>,
        feature: "social-strategy",
      },
      {
        label: "My Content Ideas",
        href: "/my-ideas",
        icon: <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M7 1.5a4 4 0 00-2 7.4V10h4V8.9A4 4 0 007 1.5zM5.5 12.5h3" /></svg>,
        feature: "social-strategy",
      },
      {
        label: "Story Outlines",
        href: "/social-plan#story-outlines",
        icon: <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2"><rect x="1.5" y="1.5" width="11" height="11" rx="1.5" /><path d="M4 5h6M4 7.5h6M4 10h4" /></svg>,
        feature: "social-strategy",
      },
      {
        label: "Analytics",
        href: "/ig-analytics",
        feature: "social-strategy",
        icon: <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2"><rect x="1.5" y="1.5" width="11" height="11" rx="2.5" /><circle cx="7" cy="7" r="2.5" /><circle cx="10.5" cy="3.5" r="0.75" fill="currentColor" stroke="none" /></svg>,
      },
      {
        label: "Account Audit",
        href: "/social-audit",
        icon: <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2"><circle cx="7" cy="7" r="5.5" /><path d="M4 7l2.5 2.5 4-4" /></svg>,
        feature: "social-strategy",
      },
      {
        label: "Goals",
        href: "/goals",
        smsOnly: true,
        icon: <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2"><circle cx="7" cy="7" r="5.5" /><circle cx="7" cy="7" r="2.5" /></svg>,
      },
      {
        label: "Brand Profile",
        href: "/social/profile",
        smsOnly: true,
        icon: <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2"><circle cx="7" cy="5" r="2.5" /><path d="M2 12.5c.5-2.5 2.5-4 5-4s4.5 1.5 5 4" /></svg>,
      },
      {
        label: "Connect Instagram",
        href: "/ig-connect",
        icon: <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M7 1v12M1 7h12" /></svg>,
      },
    ],
  },
];

export function ClientSidebar({
  name,
  unreadMessages,
  hiddenTabs = [],
  pkg = "consulting",
}: {
  name: string;
  unreadMessages: number;
  hiddenTabs?: string[];
  pkg?: "sms" | "consulting";
}) {
  const pathname = usePathname();

  const isHidden = (item: NavItem) =>
    hiddenTabs.includes(item.href.split("#")[0].replace("/", "")) || (!!item.feature && hiddenTabs.includes(item.feature));

  return (
    <aside className="fixed top-0 left-0 h-screen w-60 bg-white border-r border-[#EDEBE6] flex flex-col z-10">
      {/* Logo */}
      <div className="px-6 pt-7 pb-6 border-b border-[#EDEBE6]">
        <Logo size="sm" />
        <p className="mt-3 text-[10px] tracking-[0.22em] text-[#8C735A] uppercase truncate leading-none">{name}</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto space-y-5">
        {NAV_SECTIONS.map((section) => {
          if (section.consultingOnly && pkg !== "consulting") return null;
          const visibleItems = section.items.filter((item) => {
            if (isHidden(item)) return false;
            if (item.consultingOnly && pkg !== "consulting") return false;
            if (item.smsOnly && pkg !== "sms") return false;
            if (pkg === "sms" && !hasSmsPage(item.href) && !item.smsOnly) return false;
            return true;
          });
          if (visibleItems.length === 0) return null;
          return (
            <div key={section.section}>
              <p className="px-3 mb-1.5 text-[9px] tracking-[0.2em] uppercase text-[#b0a89e]">
                {section.section}
              </p>
              <div className="space-y-0.5">
                {visibleItems.map((item) => {
                  const to = portalHref(item.href, pkg);
                  const active = !to.includes("#") && (pathname === to || pathname.startsWith(to + "/"));
                  return (
                    <Link
                      key={item.href}
                      href={to}
                      className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-all ${
                        active
                          ? "bg-[#1A1917] text-white"
                          : "text-[#7a7268] hover:text-[#1A1917] hover:bg-[#F5F3EF]"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span className={active ? "opacity-80" : "opacity-60"}>{item.icon}</span>
                        {item.label}
                      </span>
                      {item.hasBadge && unreadMessages > 0 ? (
                        <span className={`w-4 h-4 rounded-full text-[9px] flex items-center justify-center ${active ? "bg-white text-[#1A1917]" : "bg-[#1A1917] text-white"}`}>
                          {unreadMessages}
                        </span>
                      ) : null}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Legal + Logout */}
      <div className="px-3 pb-5 border-t border-[#EDEBE6] pt-3 space-y-0.5">
        <Link href={portalHref("/account", pkg)} className="flex items-center gap-2.5 px-3 py-1.5 text-[10px] text-[#b0a89e] hover:text-[#7a7268] transition-all">
          Account and privacy
        </Link>
        <Link href={pkg === "sms" ? "/terms/social" : "/terms/consulting"} target="_blank" className="flex items-center gap-2.5 px-3 py-1.5 text-[10px] text-[#b0a89e] hover:text-[#7a7268] transition-all">
          Terms & Conditions
        </Link>
        <Link href="/privacy" target="_blank" className="flex items-center gap-2.5 px-3 py-1.5 text-[10px] text-[#b0a89e] hover:text-[#7a7268] transition-all">
          Privacy Policy
        </Link>
        <form action={clientLogoutAction}>
          <button
            type="submit"
            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-[#7a7268] hover:text-[#1A1917] hover:bg-[#F5F3EF] w-full transition-all mt-1"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2">
              <path d="M5 12H2.5a.5.5 0 01-.5-.5v-9a.5.5 0 01.5-.5H5M9.5 9.5L12 7l-2.5-2.5M12 7H5" />
            </svg>
            Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}
