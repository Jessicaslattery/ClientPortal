import { AutoRefresh } from "@/components/AutoRefresh";
import { PushRegistrar } from "@/components/PushRegistrar";
import { requireAuth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { LabelProvider } from "@/components/LabelProvider";
import { getLabelOverrides } from "@/lib/content";
import { SmsNav } from "@/components/sms/SmsNav";
import { ClientSidebar } from "@/components/client/ClientSidebar";
import { MobileNav } from "@/components/client/MobileNav";
import { Logo } from "@/components/ui/Logo";

export default async function SmsClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAuth("client");
  const labels = await getLabelOverrides();
  if (!session.clientProfileId) redirect("/login");

  const profile = session.clientProfileId
    ? await prisma.clientProfile.findUnique({
        where: { id: session.clientProfileId },
        select: {
          businessName: true,
          founderName: true,
          package: true,
          hiddenTabs: true,
          messages: {
            where: { read: false, senderRole: "founder" },
            select: { id: true },
          },
        },
      })
    : null;

  const pkg = (profile?.package ?? session.package ?? "sms") as "sms" | "consulting";
  const businessName = profile?.businessName ?? session.name ?? "My Business";
  const founderName = profile?.founderName ?? session.name ?? "";
  const hiddenTabs = profile?.hiddenTabs ?? [];
  const unreadCount = profile?.messages?.length ?? 0;

  // Consulting clients: render social pages inside the consulting portal shell
  if (pkg === "consulting") {
    return (
      <div
        className="min-h-screen flex bg-white"
        style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" }}
      >
        <div className="hidden md:block">
          <ClientSidebar
            name={founderName}
            unreadMessages={unreadCount}
            hiddenTabs={hiddenTabs}
            pkg="consulting"
          />
        </div>
        <div className="md:hidden">
          <MobileNav name={founderName} unreadMessages={unreadCount} hiddenTabs={hiddenTabs} />
        </div>
        <main className="flex-1 min-w-0 md:ml-60">
          <div className="max-w-5xl mx-auto px-4 md:px-8 pt-20 pb-24 md:py-8 page-enter">
            <><AutoRefresh /><PushRegistrar /><LabelProvider labels={labels}>{children}</LabelProvider></>
          </div>
        </main>
      </div>
    );
  }

  // SMS-only clients: render the full SMS portal shell
  return (
    <div className="flex min-h-screen bg-white" style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" }}>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-60 shrink-0 border-r border-[#EDEBE6] bg-white px-4 py-7">
        {/* Logo + client */}
        <div className="px-3 mb-8">
          <Logo size="sm" />
          <div className="mt-3 pt-3 border-t border-[#EDEBE6]">
            <p className="text-[9px] tracking-[0.22em] uppercase text-[#b0a89e] font-[300]">Social Strategy</p>
            <p className="mt-0.5 text-[13px] text-[#1A1917] font-[400] truncate">{businessName}</p>
          </div>
        </div>

        <SmsNav hiddenTabs={hiddenTabs} />

        {/* Footer */}
        <div className="mt-auto pt-4 px-3 border-t border-[#EDEBE6] space-y-1">
          <p className="text-[11px] text-[#b0a89e] px-3">{founderName}</p>
          <a href="/terms/social" target="_blank" className="block px-3 py-1 text-[10px] text-[#b0a89e] hover:text-[#7a7268] transition-all">Terms & Conditions</a>
          <a href="/privacy" target="_blank" className="block px-3 py-1 text-[10px] text-[#b0a89e] hover:text-[#7a7268] transition-all">Privacy Policy</a>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile top bar */}
        <header className="lg:hidden flex items-center justify-between px-5 py-3 border-b border-[#EDEBE6]">
          <Logo size="sm" />
          <p className="text-[9px] tracking-[0.22em] uppercase text-[#b0a89e]">Social Strategy</p>
        </header>

        <main className="flex-1 px-5 py-8 lg:px-10 lg:py-10">
          <div className="max-w-5xl">
            <><AutoRefresh /><PushRegistrar /><LabelProvider labels={labels}>{children}</LabelProvider></>
          </div>
        </main>

        {/* Mobile bottom tab bar */}
        <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-[#EDEBE6] flex mobile-bottom-nav">
          <SmsNav mobile hiddenTabs={hiddenTabs} />
        </nav>
      </div>
    </div>
  );
}
