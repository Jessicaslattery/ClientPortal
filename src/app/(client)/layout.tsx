import { AutoRefresh } from "@/components/AutoRefresh";
import { PushRegistrar } from "@/components/PushRegistrar";
import { requireAuth } from "@/lib/auth";
import { ClientSidebar } from "@/components/client/ClientSidebar";
import { MobileNav } from "@/components/client/MobileNav";
import { prisma } from "@/lib/db";
import { LabelProvider } from "@/components/LabelProvider";
import { getLabelOverrides } from "@/lib/content";
import { redirect } from "next/navigation";

export default async function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAuth("client");
  // SMS-only clients don't belong in this portal
  if (session.package === "sms") redirect("/social/overview");

  const [labels, profile] = await Promise.all([getLabelOverrides(), session.clientProfileId
    ? prisma.clientProfile.findUnique({
        where: { id: session.clientProfileId },
        select: {
          founderName: true,
          businessName: true,
          currentMonth: true,
          currentWeek: true,
          hiddenTabs: true,
          messages: {
            where: { read: false, senderRole: "founder" },
            select: { id: true },
          },
        },
      })
    : Promise.resolve(null)]);

  const unreadCount = profile?.messages.length ?? 0;
  const name = profile?.founderName ?? session.name ?? "";
  const hiddenTabs = profile?.hiddenTabs ?? [];
  const pkg = (session.package ?? "consulting") as "sms" | "consulting";

  return (
    <div className="min-h-screen flex bg-white" style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" }}>
      {/* Desktop sidebar · hidden on mobile */}
      <div className="hidden md:block">
        <ClientSidebar name={name} unreadMessages={unreadCount} hiddenTabs={hiddenTabs} pkg={pkg} />
      </div>

      {/* Mobile nav */}
      <div className="md:hidden">
        <MobileNav name={name} unreadMessages={unreadCount} hiddenTabs={hiddenTabs} pkg={pkg} />
      </div>

      <main className="flex-1 min-w-0 md:ml-60">
        <div className="w-full px-4 md:px-10 xl:px-14 pt-20 pb-24 md:py-8 page-enter">
          <><AutoRefresh /><PushRegistrar /><LabelProvider labels={labels}>{children}</LabelProvider></>
        </div>
      </main>
    </div>
  );
}
