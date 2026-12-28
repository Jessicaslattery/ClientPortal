import { AutoRefresh } from "@/components/AutoRefresh";
import { PushRegistrar } from "@/components/PushRegistrar";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { FounderSidebar } from "@/components/founder/FounderSidebar";
import { FounderMobileNav } from "@/components/founder/FounderMobileNav";

export default async function FounderLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAuth(["founder", "staff"]);
  const role = session.role as "founder" | "staff";

  const unread = await prisma.notification.count({ where: { readAt: null } }).catch(() => 0);

  const messagesUnread = await prisma.message
    .count({
      where: {
        senderRole: "client",
        read: false,
        ...(role === "staff" ? { clientProfile: { ownedByUserId: session.id } } : {}),
      },
    })
    .catch(() => 0);

  return (
    <div className="min-h-screen flex bg-white" style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" }}>
      {/* Desktop sidebar */}
      <div className="hidden md:block">
        <FounderSidebar role={role} unread={unread} messagesUnread={messagesUnread} />
      </div>
      {/* Mobile header + drawer */}
      <FounderMobileNav role={role} unread={unread} messagesUnread={messagesUnread} />
      <main className="flex-1 min-w-0 md:ml-60">
        <div className="w-full px-4 md:px-10 xl:px-14 pt-20 pb-8 md:py-10 page-enter"><><AutoRefresh /><PushRegistrar />{children}</></div>
      </main>
    </div>
  );
}
