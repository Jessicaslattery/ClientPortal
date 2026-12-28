"use client";

import { useActionState, useRef, useEffect, useState } from "react";
import { createClientTask } from "@/app/(client)/tasks/actions";

export function AddTaskForm({ folders = [] }: { folders?: string[] }) {
  const [state, formAction, pending] = useActionState(createClientTask, {});
  const formRef = useRef<HTMLFormElement>(null);
  const [showExtra, setShowExtra] = useState(false);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
      setShowExtra(false);
    }
  }, [state.success]);

  return (
    <form ref={formRef} action={formAction}>
      <div
        className="rounded-2xl border border-[#EDEBE6] bg-[#FFFFFF] px-6 pt-5 pb-5"
        style={{ boxShadow: "0 1px 4px rgba(92,71,48,0.07)" }}
      >
        <p className="text-[10px] tracking-[0.15em] uppercase text-[#b0a89e] mb-4">New Task</p>

        <div className="space-y-3">
          <input
            name="title"
            type="text"
            required
            placeholder="Task title"
            className="w-full bg-[#F5F2ED] border border-[#EDEBE6] rounded-2xl px-4 py-3 text-sm text-[#1A1917] placeholder:text-[#b0a89e] focus:outline-none focus:border-[#C8B89A]/60 transition-colors"
          />

          <div className="flex items-center gap-3">
            <label className="text-[10px] tracking-[0.12em] uppercase text-[#b0a89e] flex-shrink-0">Folder</label>
            <input
              name="folder"
              list="task-folders"
              defaultValue="General"
              maxLength={40}
              placeholder="General, Socials, Business…"
              className="flex-1 bg-[#F5F2ED] border border-[#EDEBE6] rounded-xl px-3 py-1.5 text-xs text-[#1A1917] placeholder:text-[#b0a89e] focus:outline-none focus:border-[#C8B89A]/60 transition-colors"
            />
            <datalist id="task-folders">
              {Array.from(new Set(["General", "Socials", "Business", ...folders])).map((f) => (
                <option key={f} value={f} />
              ))}
            </datalist>
          </div>
          <p className="text-[10px] text-[#b0a89e] -mt-1">Type a new folder name to make one, or pick an existing folder.</p>

          {showExtra && (
            <div className="space-y-3 pt-1">
              <textarea
                name="description"
                rows={2}
                placeholder="Description (optional)"
                className="w-full bg-[#F5F2ED] border border-[#EDEBE6] rounded-2xl px-4 py-3 text-sm text-[#1A1917] placeholder:text-[#b0a89e] focus:outline-none focus:border-[#C8B89A]/60 transition-colors resize-none"
              />
              <div className="flex items-center gap-3">
                <label className="text-[10px] tracking-[0.12em] uppercase text-[#b0a89e] flex-shrink-0">
                  Due date
                </label>
                <input
                  name="dueDate"
                  type="date"
                  className="bg-[#F5F2ED] border border-[#EDEBE6] rounded-xl px-3 py-1.5 text-xs text-[#1A1917] focus:outline-none focus:border-[#C8B89A]/60 transition-colors"
                />
              </div>
            </div>
          )}

          {state.error && (
            <p className="text-xs text-[#9B2335]">{state.error}</p>
          )}

          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={pending}
              className="px-5 py-2 rounded-full bg-[#1A1917] text-[#FAFAF8] text-[10px] tracking-[0.12em] uppercase hover:bg-[#2C2520] transition-colors disabled:opacity-40"
            >
              {pending ? "Adding…" : "Add Task"}
            </button>
            <button
              type="button"
              onClick={() => setShowExtra((v) => !v)}
              className="text-[10px] tracking-[0.1em] uppercase text-[#b0a89e] hover:text-[#1A1917] transition-colors"
            >
              {showExtra ? "Less" : "+ Date & description"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
