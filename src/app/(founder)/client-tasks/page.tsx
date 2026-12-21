import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ClientTaskBoard } from "@/components/founder/ClientTaskBoard";

export default async function ClientTasksPage() {
  await requireAuth("founder");

  const clients = await prisma.clientProfile.findMany({
    select: { id: true, founderName: true, businessName: true },
    orderBy: { founderName: "asc" },
  });

  const tasks = await prisma.task.findMany({
    where: { assignedTo: "client" },
    include: {
      clientProfile: { select: { id: true, founderName: true, businessName: true } },
    },
    orderBy: [{ completed: "asc" }, { dueDate: "asc" }, { createdAt: "desc" }],
  });

  const openCount = tasks.filter((t) => !t.completed).length;
  const doneCount = tasks.filter((t) => t.completed).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-[300] tracking-tight text-[#1A1917]">Client Tasks</h1>
        <p className="mt-1 text-sm text-[#b0a89e]">
          {openCount} open · {doneCount} completed
        </p>
      </div>

      <ClientTaskBoard
        clients={clients}
        tasks={tasks.map((t) => ({
          id: t.id,
          title: t.title,
          category: t.category,
          priority: t.priority,
          dueDate: t.dueDate ? t.dueDate.toISOString() : null,
          notes: t.notes,
          completed: t.completed,
          completedAt: t.completedAt ? t.completedAt.toISOString() : null,
          clientProfileId: t.clientProfileId,
          clientProfile: t.clientProfile,
        }))}
      />
    </div>
  );
}
