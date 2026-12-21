import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { DeleteAccountButton } from "./DeleteAccountButton";

export const dynamic = "force-dynamic";

export default async function AccountsPage() {
  await requireAuth("founder");

  const users = await prisma.user.findMany({
    where: { role: { notIn: ["founder", "staff"] } },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
      clientProfile: { select: { businessName: true } },
    },
  });

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-xl text-[#1A1917] mb-1">Accounts cleanup</h1>
      <p className="text-sm text-[#7a7268] mb-6">
        Every client login in the database, including any with no profile attached. Delete anything that is not a real client.
      </p>
      {users.length === 0 ? (
        <p className="text-sm text-[#7a7268]">No client accounts.</p>
      ) : (
        <ul className="divide-y divide-[#EDEBE6] border border-[#EDEBE6] rounded-xl">
          {users.map((u) => {
            const label = u.clientProfile?.businessName || u.name || u.email;
            return (
              <li key={u.id} className="flex items-center justify-between gap-4 p-4">
                <div className="min-w-0">
                  <p className="text-sm text-[#1A1917] truncate">{label}</p>
                  <p className="text-xs text-[#7a7268] truncate">
                    {u.email} · {u.role}
                    {!u.clientProfile && " · no profile (orphan)"} · {u.createdAt.toLocaleDateString("en-AU")}
                  </p>
                </div>
                <DeleteAccountButton userId={u.id} label={label} />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
