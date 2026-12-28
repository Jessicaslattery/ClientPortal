import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { TaskList } from "@/components/client/TaskList";
import { AddTaskForm } from "@/components/client/AddTaskForm";

export default async function SmsTasksPage() {
  const session = await requireAuth("client");
  if (!session.clientProfileId) redirect("/login");

  const tasks = await prisma.task.findMany({
    where: { clientProfileId: session.clientProfileId, assignedTo: "client" }, // never show the founder's own tasks
    orderBy: [{ completed: "asc" }, { dueDate: "asc" }, { createdAt: "desc" }],
  });

  const open = tasks.filter((t) => !t.completed);
  const done = tasks.filter((t) => t.completed);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-[200] text-[#1A1917] tracking-tight">Tasks</h1>
        <p className="mt-1 text-sm text-[#7a7268] font-[300]">
          {open.length} open · {done.length} completed
        </p>
      </div>

      <AddTaskForm folders={Array.from(new Set(tasks.map((t) => t.category || "General")))} />

      {open.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#EDEBE6] px-8 py-10 text-center">
          <p className="text-sm text-[#b0a89e]">No open tasks right now.</p>
          <p className="text-xs text-[#b0a89e]/70 mt-1">Your strategist may add tasks for you, or add your own above.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {["General", ...Array.from(new Set(open.map((t) => t.category || "General"))).filter((f) => f !== "General").sort()]
            .filter((f) => open.some((t) => (t.category || "General") === f))
            .map((f) => (
              <div key={f}>
                <h2 className="text-[10px] tracking-[0.15em] uppercase text-[#b0a89e] mb-3">{f}</h2>
                <TaskList tasks={open.filter((t) => (t.category || "General") === f)} />
              </div>
            ))}
        </div>
      )}

      {done.length > 0 && (
        <div>
          <h2 className="text-[10px] tracking-[0.15em] uppercase text-[#b0a89e] mb-3">Completed</h2>
          <div className="rounded-2xl border border-[#EDEBE6] divide-y divide-[#EDEBE6] opacity-60">
            {done.slice(0, 10).map((task) => (
              <div key={task.id} className="flex items-center gap-3 px-5 py-3.5">
                <div className="w-3.5 h-3.5 border border-[#2D6A4F] bg-[#2D6A4F]/20 flex items-center justify-center shrink-0">
                  <svg width="8" height="8" viewBox="0 0 8 8" fill="none" stroke="#2D6A4F" strokeWidth="1.5">
                    <path d="M1.5 4l2 2 3-3" />
                  </svg>
                </div>
                <span className="text-xs text-[#7a7268] line-through">{task.title}</span>
                {task.completedAt && (
                  <span className="ml-auto text-[10px] text-[#b0a89e]">
                    {new Date(task.completedAt).toLocaleDateString("en-AU", { day: "numeric", month: "short" })}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
