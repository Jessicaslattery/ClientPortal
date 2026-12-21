"use client";

import { useState, useTransition, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { moveClientAction, ClientBoardStatus } from "@/app/(founder)/clients/actions";

type Client = {
  id: string;
  founderName: string;
  businessName: string;
  tier: string | null;
  monthlyInvestment: number | null;
  isActive: boolean;
  currentMonth: number;
  startDate: Date | string;
  endDate: Date | string | null;
};

function deriveStatus(c: Client): ClientBoardStatus {
  if (c.isActive && c.currentMonth <= 1) return "onboarding";
  if (c.isActive) return "active";
  if (!c.isActive && c.endDate && new Date(c.endDate) > new Date()) return "cancelling";
  return "past";
}

const COLUMNS: { id: ClientBoardStatus; label: string; accent: string; dot: string }[] = [
  { id: "onboarding", label: "Onboarding", accent: "#8C735A", dot: "#C8B89A" },
  { id: "active",     label: "Active",     accent: "#2D6A4F", dot: "#4CAF82" },
  { id: "cancelling", label: "Cancelling", accent: "#9B2335", dot: "#E05C6E" },
  { id: "past",       label: "Past",       accent: "#b0a89e", dot: "#b0a89e" },
];

function formatMoney(n: number) {
  return `$${n.toLocaleString("en-AU")}`;
}

function ClientRow({
  client,
  col,
  isDragging,
  onDragStart,
  onDragEnd,
}: {
  client: Client;
  col: (typeof COLUMNS)[number];
  isDragging: boolean;
  onDragStart: (id: string) => void;
  onDragEnd: () => void;
}) {
  const router = useRouter();
  const didDrag = useRef(false);

  return (
    <div
      draggable
      onDragStart={() => { didDrag.current = true; onDragStart(client.id); }}
      onDragEnd={() => { onDragEnd(); setTimeout(() => { didDrag.current = false; }, 50); }}
      onClick={() => { if (!didDrag.current) router.push(`/clients/${client.id}`); }}
      className="flex items-center gap-4 px-4 py-3.5 hover:bg-[#FAFAF8] transition-colors cursor-pointer select-none"
      style={{ opacity: isDragging ? 0.35 : 1 }}
    >
      {/* Drag handle */}
      <div className="shrink-0 text-[#D0CBc4]">
        <svg width="10" height="14" viewBox="0 0 10 14" fill="none">
          <circle cx="2.5" cy="2.5" r="1.5" fill="currentColor" />
          <circle cx="7.5" cy="2.5" r="1.5" fill="currentColor" />
          <circle cx="2.5" cy="7" r="1.5" fill="currentColor" />
          <circle cx="7.5" cy="7" r="1.5" fill="currentColor" />
          <circle cx="2.5" cy="11.5" r="1.5" fill="currentColor" />
          <circle cx="7.5" cy="11.5" r="1.5" fill="currentColor" />
        </svg>
      </div>

      {/* Avatar */}
      <div
        className="w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-[12px] font-medium"
        style={{ background: `${col.accent}14`, color: col.accent }}
      >
        {client.founderName.charAt(0).toUpperCase()}
      </div>

      {/* Name + business */}
      <div className="flex-1 min-w-0">
        <p className="text-[13px] text-[#1A1917] leading-tight">{client.founderName}</p>
        <p className="text-[10px] text-[#b0a89e] truncate">{client.businessName}</p>
      </div>

      {/* Month */}
      <div className="hidden sm:block w-20 shrink-0">
        <p className="text-[9px] tracking-[0.14em] text-[#b0a89e] uppercase">Month</p>
        <p className="text-[13px] text-[#7a7268]">{client.currentMonth}</p>
      </div>

      {/* Revenue */}
      <div className="w-28 shrink-0 text-right">
        {client.monthlyInvestment ? (
          <>
            <p className="text-base font-[500] text-[#1A1917] leading-tight">
              {formatMoney(Math.round(client.monthlyInvestment / 4))}
              <span className="text-[10px] text-[#b0a89e] font-[400]">/wk</span>
            </p>
            <p className="text-[10px] text-[#b0a89e]">{formatMoney(client.monthlyInvestment)}/mo</p>
          </>
        ) : (
          <p className="text-sm text-[#b0a89e]">{client.tier ?? "—"}</p>
        )}
      </div>

      {/* Arrow */}
      <span className="shrink-0 text-[#b0a89e] text-sm">→</span>
    </div>
  );
}

export function ClientBoard({ clients: initial }: { clients: Client[] }) {
  const [clients, setClients] = useState(initial);
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<ClientBoardStatus | null>(null);
  const [, startTransition] = useTransition();

  function onDragStart(clientId: string) {
    setDragging(clientId);
  }

  function onDragOver(e: React.DragEvent, col: ClientBoardStatus) {
    e.preventDefault();
    setOver(col);
  }

  function onDrop(e: React.DragEvent, toStatus: ClientBoardStatus) {
    e.preventDefault();
    if (!dragging) return;
    const clientId = dragging;
    setDragging(null);
    setOver(null);

    setClients((prev) =>
      prev.map((c) => {
        if (c.id !== clientId) return c;
        const now = new Date();
        const thirtyDays = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
        if (toStatus === "onboarding") return { ...c, isActive: true, currentMonth: 1, endDate: null };
        if (toStatus === "active") return { ...c, isActive: true, currentMonth: Math.max(c.currentMonth, 2), endDate: null };
        if (toStatus === "cancelling") return { ...c, isActive: false, endDate: thirtyDays };
        return { ...c, isActive: false, endDate: now };
      })
    );

    startTransition(() => moveClientAction(clientId, toStatus));
  }

  function onDragEnd() {
    setDragging(null);
    setOver(null);
  }

  const byStatus = Object.fromEntries(
    COLUMNS.map((col) => [col.id, clients.filter((c) => deriveStatus(c) === col.id)])
  ) as Record<ClientBoardStatus, Client[]>;

  // Active + onboarding MRR for revenue summary
  const activeMRR = [...byStatus.active, ...byStatus.onboarding]
    .reduce((sum, c) => sum + (c.monthlyInvestment ?? 0), 0);

  return (
    <div className="space-y-2">
      {/* Revenue summary strip */}
      {activeMRR > 0 && (
        <div className="flex items-center gap-6 px-4 py-3 rounded-xl bg-[#F5F3EF] border border-[#EDEBE6] mb-4">
          <div>
            <p className="text-[8px] tracking-[0.2em] uppercase text-[#b0a89e]">Monthly Revenue</p>
            <p className="text-lg font-[400] text-[#1A1917] mt-0.5">{formatMoney(activeMRR)}</p>
          </div>
          <div className="w-px h-8 bg-[#EDEBE6]" />
          <div>
            <p className="text-[8px] tracking-[0.2em] uppercase text-[#b0a89e]">Weekly</p>
            <p className="text-lg font-[400] text-[#1A1917] mt-0.5">{formatMoney(Math.round(activeMRR / 4))}</p>
          </div>
          <div className="w-px h-8 bg-[#EDEBE6]" />
          <div>
            <p className="text-[8px] tracking-[0.2em] uppercase text-[#b0a89e]">Active Clients</p>
            <p className="text-lg font-[400] text-[#1A1917] mt-0.5">{byStatus.active.length + byStatus.onboarding.length}</p>
          </div>
        </div>
      )}

      {/* Sections */}
      {COLUMNS.map((col) => {
        const colClients = byStatus[col.id];
        const isOver = over === col.id;
        const sectionMRR = colClients.reduce((sum, c) => sum + (c.monthlyInvestment ?? 0), 0);

        return (
          <div
            key={col.id}
            onDragOver={(e) => onDragOver(e, col.id)}
            onDrop={(e) => onDrop(e, col.id)}
            onDragLeave={() => setOver(null)}
            className="rounded-2xl transition-all"
            style={{
              border: `1.5px ${isOver ? "dashed" : "solid"} ${isOver ? col.accent : "#EDEBE6"}`,
              background: isOver ? `${col.accent}06` : "transparent",
            }}
          >
            {/* Section header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#EDEBE6]">
              <div className="flex items-center gap-2.5">
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: col.dot }}
                />
                <span
                  className="text-[9px] tracking-[0.2em] uppercase"
                  style={{ color: col.accent }}
                >
                  {col.label}
                </span>
                <span
                  className="text-[9px] px-1.5 py-0.5 rounded-full"
                  style={{ background: `${col.accent}14`, color: col.accent }}
                >
                  {colClients.length}
                </span>
              </div>
              {sectionMRR > 0 && (
                <span className="text-[10px] text-[#7a7268]">
                  {formatMoney(sectionMRR)}<span className="text-[#b0a89e]">/mo</span>
                </span>
              )}
            </div>

            {/* Client rows */}
            {colClients.length > 0 ? (
              <div className="divide-y divide-[#EDEBE6]">
                {colClients.map((client) => (
                  <ClientRow
                    key={client.id}
                    client={client}
                    col={col}
                    isDragging={dragging === client.id}
                    onDragStart={onDragStart}
                    onDragEnd={onDragEnd}
                  />
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-center py-5">
                <p className="text-[10px] text-[#c8c0b8]">
                  {isOver ? "Drop to move here" : "No clients"}
                </p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
