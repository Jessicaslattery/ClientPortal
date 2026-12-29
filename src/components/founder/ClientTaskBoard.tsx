"use client";

import { useState, useTransition, useEffect, useActionState, useRef } from "react";
import {
  createClientTaskAction,
  completeClientTaskAction,
  reopenClientTaskAction,
} from "@/app/(founder)/client-tasks/actions";
import { updateTaskAction, deleteTaskAction } from "@/app/(founder)/my-tasks/actions";
import { sendFounderMessageAction } from "@/app/(founder)/inbox/actions";

type Client = { id: string; founderName: string; businessName: string };
type Task = {
  id: string;
  title: string;
  category: string;
  priority: string;
  dueDate: string | null;
  notes: string | null;
  completed: boolean;
  completedAt: string | null;
  clientProfileId: string | null;
  clientProfile: Client | null;
};

const PRIORITY_DOT: Record<string, string> = {
  high: "bg-[#9B2335]",
  medium: "bg-[#C8B89A]",
  low: "bg-[#2D6A4F]",
};

function formatDueDate(iso: string | null) {
  if (!iso) return null;
  const d = new Date(iso);
  const now = new Date(); now.setHours(0, 0, 0, 0);
  const diff = Math.round((d.getTime() - now.getTime()) / 86400000);
  if (diff < 0) return { label: `${Math.abs(diff)}d overdue`, overdue: true };
  if (diff === 0) return { label: "Today", overdue: false };
  if (diff === 1) return { label: "Tomorrow", overdue: false };
  return { label: d.toLocaleDateString("en-AU", { day: "numeric", month: "short" }), overdue: false };
}

// ─── Inline reminder composer ─────────────────────────────────────────────────

function ReminderPanel({
  task,
  client,
  onClose,
}: {
  task: Task;
  client: Client;
  onClose: () => void;
}) {
  const [message, setMessage] = useState(
    `Hey ${client.founderName}! Just a quick reminder about your task: "${task.title}". Let me know if you need any help! 🙌`
  );
  const [pending, startTransition] = useTransition();
  const [sent, setSent] = useState(false);

  function send() {
    if (!message.trim() || !task.clientProfileId) return;
    startTransition(async () => {
      const fd = new FormData();
      fd.set("clientProfileId", task.clientProfileId!);
      fd.set("content", message.trim());
      await sendFounderMessageAction({}, fd);
      setSent(true);
      setTimeout(onClose, 1200);
    });
  }

  return (
    <div className="px-4 pb-4 pl-11 border-t border-[#F0EDE8] bg-[#FAFAF8]">
      <div className="pt-3 space-y-2.5">
        <p className="text-[9px] tracking-[0.1em] text-[#b0a89e]">Send reminder to {client.founderName}</p>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={3}
          className="w-full bg-white border border-[#EDEBE6] rounded-xl px-3 py-2 text-xs text-[#1A1917] placeholder:text-[#b0a89e] focus:outline-none focus:border-[#C8B89A] transition-colors resize-none"
        />
        {sent ? (
          <p className="text-[10px] text-[#2D6A4F]">Sent ✓</p>
        ) : (
          <div className="flex items-center gap-3">
            <button onClick={send} disabled={pending || !message.trim()}
              className="px-4 py-1.5 rounded-xl bg-[#1A1917] text-[#FAFAF8] text-[10px] tracking-[0.08em] hover:bg-[#2C2520] transition-colors disabled:opacity-40"
            >{pending ? "Sending…" : "Send"}</button>
            <button onClick={onClose} className="text-[10px] text-[#b0a89e] hover:text-[#1A1917] transition-colors">Cancel</button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Inline task row ──────────────────────────────────────────────────────────

function ClientTaskRow({ task, client }: { task: Task; client: Client }) {
  const [panel, setPanel] = useState<"edit" | "remind" | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [checkPending, startCheckTrans] = useTransition();
  const [deletePending, startDeleteTrans] = useTransition();
  const [editState, editAction, editPending] = useActionState(updateTaskAction, {});

  useEffect(() => { if (editState.success) setPanel(null); }, [editState.success]);

  const due = formatDueDate(task.dueDate);
  const dueDateIso = task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : "";

  return (
    <div className={task.completed ? "opacity-50" : ""}>
      <div className="flex items-start gap-3 px-4 py-3 hover:bg-[#F5F3EF] transition-colors">
        {/* Checkbox */}
        <button
          onClick={() => startCheckTrans(() =>
            task.completed ? reopenClientTaskAction(task.id) : completeClientTaskAction(task.id)
          )}
          disabled={checkPending}
          className="mt-0.5 shrink-0 w-4 h-4 rounded border border-[#DDD5C8] flex items-center justify-center hover:border-[#C8B89A] disabled:opacity-40 transition-colors"
        >
          {task.completed && (
            <svg width="9" height="9" viewBox="0 0 9 9" fill="none" stroke="#2D6A4F" strokeWidth="1.5">
              <path d="M1.5 4.5l2 2 4-4" />
            </svg>
          )}
          {checkPending && <div className="w-2 h-2 rounded-full bg-[#C8B89A] animate-pulse" />}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${PRIORITY_DOT[task.priority] ?? "bg-[#C8B89A]"}`} />
            <p className={`text-sm ${task.completed ? "line-through text-[#b0a89e]" : "text-[#1A1917]"}`}>{task.title}</p>
          </div>
          <div className="flex items-center gap-3 mt-0.5 pl-3.5 flex-wrap">
            <span className="text-[10px] text-[#b0a89e]">{task.category}</span>
            {due && (
              <span className={`text-[10px] ${due.overdue ? "text-[#9B2335]" : "text-[#b0a89e]"}`}>{due.label}</span>
            )}
            {task.completed && task.completedAt && (
              <span className="text-[10px] text-[#2D6A4F]">
                Done {new Date(task.completedAt).toLocaleDateString("en-AU", { day: "numeric", month: "short" })}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Remind inline */}
          {!task.completed && (
            <button
              onClick={() => setPanel(panel === "remind" ? null : "remind")}
              title="Send reminder"
              className={`transition-colors ${panel === "remind" ? "text-[#C8B89A]" : "text-[#b0a89e] hover:text-[#1A1917]"}`}
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.2">
                <path d="M6 1C3.24 1 1 3.24 1 6c0 1.18.42 2.26 1.11 3.1L1.5 11l1.9-.61C4.1 10.76 5.03 11 6 11c2.76 0 5-2.24 5-5S8.76 1 6 1z" />
              </svg>
            </button>
          )}
          {/* Edit */}
          <button
            onClick={() => { setPanel(panel === "edit" ? null : "edit"); setConfirmDelete(false); }}
            title="Edit"
            className={`transition-colors ${panel === "edit" ? "text-[#C8B89A]" : "text-[#b0a89e] hover:text-[#1A1917]"}`}
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.2">
              <path d="M8.5 1.5l2 2L4 10H2v-2l6.5-6.5z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Remind panel */}
      {panel === "remind" && (
        <ReminderPanel task={task} client={client} onClose={() => setPanel(null)} />
      )}

      {/* Edit panel */}
      {panel === "edit" && (
        <div className="px-4 pb-4 pl-11 border-t border-[#F5F3EF]">
          <form action={editAction} className="pt-3 space-y-3">
            <input type="hidden" name="taskId" value={task.id} />
            <input
              name="title" required defaultValue={task.title}
              className="w-full bg-[#FAFAF8] border border-[#EDEBE6] rounded-xl px-3 py-2 text-sm text-[#1A1917] focus:outline-none focus:border-[#C8B89A] transition-colors"
            />
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[9px] tracking-[0.1em] text-[#b0a89e] mb-1">Category</label>
                <input name="category" defaultValue={task.category}
                  className="w-full bg-[#FAFAF8] border border-[#EDEBE6] rounded-xl px-3 py-1.5 text-xs text-[#1A1917] focus:outline-none focus:border-[#C8B89A] transition-colors"
                />
              </div>
              <div>
                <label className="block text-[9px] tracking-[0.1em] text-[#b0a89e] mb-1">Priority</label>
                <select name="priority" defaultValue={task.priority}
                  className="w-full bg-[#FAFAF8] border border-[#EDEBE6] rounded-xl px-3 py-1.5 text-xs text-[#1A1917] focus:outline-none focus:border-[#C8B89A] transition-colors"
                >
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
              <div>
                <label className="block text-[9px] tracking-[0.1em] text-[#b0a89e] mb-1">Due date</label>
                <input name="dueDate" type="date" defaultValue={dueDateIso}
                  className="w-full bg-[#FAFAF8] border border-[#EDEBE6] rounded-xl px-3 py-1.5 text-xs text-[#1A1917] focus:outline-none focus:border-[#C8B89A] transition-colors"
                />
              </div>
            </div>
            <textarea name="notes" defaultValue={task.notes ?? ""} rows={2} placeholder="Notes…"
              className="w-full bg-[#FAFAF8] border border-[#EDEBE6] rounded-xl px-3 py-2 text-xs text-[#1A1917] placeholder:text-[#b0a89e] focus:outline-none focus:border-[#C8B89A] transition-colors resize-none"
            />
            {editState.error && <p className="text-xs text-[#9B2335]">{editState.error}</p>}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button type="submit" disabled={editPending}
                  className="px-4 py-1.5 rounded-xl bg-[#1A1917] text-[#FAFAF8] text-[10px] tracking-[0.08em] hover:bg-[#2C2520] transition-colors disabled:opacity-40"
                >{editPending ? "Saving…" : "Save"}</button>
                <button type="button" onClick={() => setPanel(null)}
                  className="text-[10px] text-[#b0a89e] hover:text-[#1A1917] transition-colors"
                >Cancel</button>
              </div>
              {confirmDelete ? (
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-[#9B2335]">Delete permanently?</span>
                  <button type="button" disabled={deletePending}
                    onClick={() => startDeleteTrans(() => deleteTaskAction(task.id))}
                    className="text-[10px] text-[#9B2335] hover:opacity-70 disabled:opacity-40"
                  >{deletePending ? "Deleting…" : "Yes, delete"}</button>
                  <button type="button" onClick={() => setConfirmDelete(false)} className="text-[10px] text-[#b0a89e] hover:text-[#1A1917]">Cancel</button>
                </div>
              ) : (
                <button type="button" onClick={() => setConfirmDelete(true)}
                  className="text-[10px] text-[#b0a89e] hover:text-[#9B2335] transition-colors"
                >Delete</button>
              )}
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

// ─── Add task form per client ─────────────────────────────────────────────────

function AddClientTaskForm({ clientId, onClose }: { clientId: string; onClose: () => void }) {
  const [state, formAction, pending] = useActionState(createClientTaskAction, {});
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => { if (state.success) { formRef.current?.reset(); onClose(); } }, [state.success, onClose]);

  return (
    <form ref={formRef} action={formAction} className="px-4 py-3 border-t border-[#EDEBE6] space-y-3 bg-[#FAFAF8]">
      <input type="hidden" name="clientProfileId" value={clientId} />
      <input
        name="title" required autoFocus placeholder="What does this client need to do?"
        className="w-full bg-white border border-[#EDEBE6] rounded-xl px-3 py-2 text-sm text-[#1A1917] placeholder:text-[#b0a89e] focus:outline-none focus:border-[#C8B89A] transition-colors"
      />
      <div className="grid grid-cols-3 gap-2">
        <input name="category" defaultValue="General" placeholder="Category"
          className="bg-white border border-[#EDEBE6] rounded-xl px-3 py-1.5 text-xs text-[#1A1917] focus:outline-none focus:border-[#C8B89A] transition-colors"
        />
        <select name="priority" defaultValue="medium"
          className="bg-white border border-[#EDEBE6] rounded-xl px-3 py-1.5 text-xs text-[#1A1917] focus:outline-none focus:border-[#C8B89A] transition-colors"
        >
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <input name="dueDate" type="date"
          className="bg-white border border-[#EDEBE6] rounded-xl px-3 py-1.5 text-xs text-[#1A1917] focus:outline-none focus:border-[#C8B89A] transition-colors"
        />
      </div>
      {state.error && <p className="text-xs text-[#9B2335]">{state.error}</p>}
      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending}
          className="px-4 py-1.5 rounded-xl bg-[#1A1917] text-[#FAFAF8] text-[10px] tracking-[0.08em] hover:bg-[#2C2520] transition-colors disabled:opacity-40"
        >{pending ? "Adding…" : "Add task"}</button>
        <button type="button" onClick={onClose} className="text-[10px] text-[#b0a89e] hover:text-[#1A1917] transition-colors">Cancel</button>
      </div>
    </form>
  );
}

// ─── Client group card ────────────────────────────────────────────────────────

function ClientGroup({ client, tasks }: { client: Client; tasks: Task[] }) {
  const [addingTask, setAddingTask] = useState(false);
  const [showDone, setShowDone] = useState(false);

  const open = tasks.filter((t) => !t.completed);
  const done = tasks.filter((t) => t.completed);

  return (
    <div className="rounded-3xl border border-[#DDD5C8] bg-[#FFFFFF] overflow-hidden" style={{ boxShadow: "0 1px 3px rgba(92,71,48,0.08)" }}>
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#EDEBE6]">
        <div>
          <div className="flex items-center gap-2">
            <p className="text-sm text-[#1A1917]">{client.founderName}</p>
            {open.length > 0 && (
              <span className="text-[10px] bg-[#F5F3EF] text-[#b0a89e] px-1.5 py-0.5 rounded-full">{open.length} open</span>
            )}
            {done.length > 0 && (
              <span className="text-[10px] bg-[#E5F2EC] text-[#2D6A4F] px-1.5 py-0.5 rounded-full">{done.length} done</span>
            )}
          </div>
          <p className="text-[10px] text-[#b0a89e]">{client.businessName}</p>
        </div>
        <button
          onClick={() => setAddingTask((v) => !v)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1A1917] text-[#FAFAF8] text-[10px] tracking-[0.08em] hover:bg-[#2C2520] transition-colors"
        >
          <svg width="9" height="9" viewBox="0 0 9 9" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M4.5 1v7M1 4.5h7" />
          </svg>
          Add task
        </button>
      </div>

      {/* Add form */}
      {addingTask && <AddClientTaskForm clientId={client.id} onClose={() => setAddingTask(false)} />}

      {/* Open tasks */}
      {open.length === 0 && !addingTask && (
        <div className="px-5 py-4 text-center">
          <p className="text-xs text-[#DDD5C8]">No open tasks, add one above</p>
        </div>
      )}
      {open.length > 0 && (
        <div className="divide-y divide-[#EDEBE6]">
          {open.map((t) => <ClientTaskRow key={t.id} task={t} client={client} />)}
        </div>
      )}

      {/* Completed toggle */}
      {done.length > 0 && (
        <div className="border-t border-[#EDEBE6]">
          <button
            onClick={() => setShowDone((v) => !v)}
            className="w-full flex items-center gap-2 px-5 py-2.5 text-[10px] text-[#b0a89e] hover:bg-[#F5F3EF] transition-colors"
          >
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="#2D6A4F" strokeWidth="1.5">
              <path d="M1.5 5l2.5 2.5 5-5" />
            </svg>
            {showDone ? "Hide completed" : `${done.length} completed`}
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.2"
              className={`ml-auto transition-transform ${showDone ? "rotate-180" : ""}`}>
              <path d="M2 3.5l3 3 3-3" />
            </svg>
          </button>
          {showDone && (
            <div className="divide-y divide-[#EDEBE6] border-t border-[#EDEBE6]">
              {done.map((t) => <ClientTaskRow key={t.id} task={t} client={client} />)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Main board ───────────────────────────────────────────────────────────────

export function ClientTaskBoard({ clients, tasks }: { clients: Client[]; tasks: Task[] }) {
  const [filterClient, setFilterClient] = useState<string>("all");

  const clientsWithTasks = clients.map((c) => ({
    ...c,
    tasks: tasks.filter((t) => t.clientProfileId === c.id),
  }));

  const visible = filterClient === "all"
    ? clientsWithTasks
    : clientsWithTasks.filter((c) => c.id === filterClient);

  return (
    <div className="space-y-5">
      {/* Filter bar */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="flex items-center gap-1 bg-[#EDE5D8] rounded-2xl p-1 max-w-full overflow-x-auto">
          <button
            onClick={() => setFilterClient("all")}
            className={`px-4 py-1.5 rounded-xl text-[10px] tracking-[0.1em] transition-all ${filterClient === "all" ? "bg-[#FFFFFF] text-[#1A1917] shadow-sm" : "text-[#7a7268] hover:text-[#1A1917]"}`}
          >
            All clients
          </button>
          {clients.map((c) => (
            <button
              key={c.id}
              onClick={() => setFilterClient(c.id)}
              className={`px-4 py-1.5 rounded-xl text-[10px] tracking-[0.1em] transition-all whitespace-nowrap ${filterClient === c.id ? "bg-[#FFFFFF] text-[#1A1917] shadow-sm" : "text-[#7a7268] hover:text-[#1A1917]"}`}
            >
              {c.founderName}
            </button>
          ))}
        </div>
      </div>

      {/* Client groups */}
      <div className="space-y-5">
        {visible.map((c) => (
          <ClientGroup key={c.id} client={c} tasks={c.tasks} />
        ))}
        {visible.length === 0 && (
          <div className="rounded-3xl border border-dashed border-[#DDD5C8] px-8 py-16 text-center">
            <p className="text-sm text-[#b0a89e]">No clients yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
