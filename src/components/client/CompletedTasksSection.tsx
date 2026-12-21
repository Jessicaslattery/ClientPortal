"use client";

import { useState, useTransition } from "react";
import { reopenTask } from "@/app/(client)/tasks/actions";

type Task = {
  id: string;
  title: string;
  completedAt: Date | null;
};

function CompletedTaskRow({ task }: { task: Task }) {
  const [, startTransition] = useTransition();

  function handleReopen() {
    startTransition(() => reopenTask(task.id));
  }

  return (
    <div className="flex items-center gap-3 px-5 py-3.5 group">
      <div className="w-3.5 h-3.5 border border-[#2D6A4F] bg-[#2D6A4F]/20 flex items-center justify-center flex-shrink-0 rounded-full">
        <svg width="8" height="8" viewBox="0 0 8 8" fill="none" stroke="#2D6A4F" strokeWidth="1.5">
          <path d="M1.5 4l2 2 3-3" />
        </svg>
      </div>
      <span className="text-xs text-[#7a7268] line-through flex-1 min-w-0 truncate">{task.title}</span>
      {task.completedAt && (
        <span className="text-[10px] text-[#b0a89e] flex-shrink-0">
          {new Date(task.completedAt).toLocaleDateString("en-AU", {
            day: "numeric",
            month: "short",
          })}
        </span>
      )}
      <button
        onClick={handleReopen}
        className="text-[9px] tracking-[0.08em] uppercase text-[#b0a89e] hover:text-[#1A1917] transition-colors opacity-0 group-hover:opacity-100 flex-shrink-0"
      >
        Reopen
      </button>
    </div>
  );
}

export function CompletedTasksSection({ tasks }: { tasks: Task[] }) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 mb-3 group"
      >
        <svg
          width="10"
          height="10"
          viewBox="0 0 10 10"
          fill="none"
          className={`text-[#b0a89e] transition-transform ${open ? "rotate-90" : ""}`}
        >
          <path d="M3 2l4 3-4 3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="text-[10px] tracking-[0.15em] uppercase text-[#b0a89e] group-hover:text-[#7a7268] transition-colors">
          Completed · {tasks.length}
        </span>
      </button>

      {open && (
        <div className="rounded-2xl border border-[#EDEBE6] divide-y divide-[#EDEBE6] opacity-70">
          {tasks.map((task) => (
            <CompletedTaskRow key={task.id} task={task} />
          ))}
        </div>
      )}
    </div>
  );
}
