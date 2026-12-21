import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Link from "next/link";
import { ClientBoard } from "@/components/founder/ClientBoard";

export default async function ClientsListPage() {
  const session = await requireAuth(["founder", "staff"]);
  const isStaff = session.role === "staff";

  const clientInclude = {
    tasks: { select: { completed: true, assignedTo: true, createdAt: true } },
    goals: { select: { progressPercent: true, status: true } },
    checkIns: { orderBy: { createdAt: "desc" as const }, take: 5 },
    messages: { orderBy: { createdAt: "desc" as const }, take: 5, select: { createdAt: true } },
    wins: { orderBy: { createdAt: "desc" as const }, take: 5, select: { createdAt: true } },
  };

  const [clients, staffClients] = await Promise.all([
    prisma.clientProfile.findMany({
      where: isStaff ? { ownedByUserId: session.id } : undefined,
      include: clientInclude,
      orderBy: { founderName: "asc" },
    }),
    !isStaff
      ? prisma.clientProfile.findMany({
          where: { NOT: { ownedByUserId: null } },
          include: clientInclude,
          orderBy: { founderName: "asc" },
        })
      : Promise.resolve([]),
  ]);

  // For founder, exclude staff-owned clients from the main list
  const myClients = isStaff ? clients : clients.filter((c) => !c.ownedByUserId);

  const activeCount = myClients.filter((c) => c.isActive).length;
  const pastCount = myClients.filter((c) => !c.isActive).length;

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-4xl font-[300] tracking-tight text-[#1A1917]">Clients</h1>
          <p className="mt-1.5 text-sm text-[#7a7268]">
            {activeCount} active · {pastCount} past — drag to move between stages
          </p>
        </div>
        <div className="flex items-center gap-4">
        <Link href="/clients/accounts" className="text-xs text-[#7a7268] hover:text-[#1A1917] transition-colors">
          Accounts cleanup
        </Link>
        <Link
          href="/clients/new"
          className="px-5 py-2.5 rounded-2xl bg-[#1A1917] text-[#FAFAF8] text-xs tracking-[0.12em] hover:bg-[#2C2520] transition-colors"
        >
          Add client
        </Link>
        </div>
      </div>

      <ClientBoard clients={myClients} />

      {myClients.length === 0 && staffClients.length === 0 && (
        <div className="rounded-3xl border border-[#EDEBE6] px-8 py-16 text-center">
          <p className="text-2xl font-[300] tracking-wide text-[#1A1917]">No clients yet</p>
          <p className="mt-2 text-sm text-[#7a7268]">Add your first client to get started.</p>
        </div>
      )}

      {/* Staff clients: visible to founder only */}
      {!isStaff && staffClients.length > 0 && (
        <div className="mt-8 pt-8 border-t border-[#EDEBE6]">
          <h2 className="text-[10px] tracking-[0.2em] text-[#b0a89e] mb-3">
            Staff clients · {staffClients.length}
          </h2>
          <ClientBoard clients={staffClients} />
        </div>
      )}
    </div>
  );
}
