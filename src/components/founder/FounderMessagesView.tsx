"use client";

import { useState, useRef, useEffect, useActionState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toggleFounderReactionAction } from "@/app/(founder)/inbox/react-action";
import { ReactableMessage, applyToggle } from "@/components/MessageReactions";
import { sendFounderMessageAction, scheduleMessageAction, markConversationUnreadAction, deleteMessageForEveryoneAction, editFounderMessageAction } from "@/app/(founder)/inbox/actions";

const EMOJI_CATEGORIES: { label: string; emojis: string[] }[] = [
  { label: "Recent", emojis: ["😊","😂","🙏","❤️","🔥","✅","👍","🎉","😍","🤔","💪","🙌"] },
  { label: "Faces", emojis: ["😀","😃","😄","😁","😆","😅","😂","🤣","😊","😇","🙂","🙃","😉","😌","😍","🥰","😘","😗","😙","😚","😋","😛","😜","🤪","😝","🤑","🤗","🤭","🤫","🤔","🤐","🤨","😐","😑","😶","😏","😒","🙄","😬","🤥","😔","😪","🤤","😴","😷","🤒","🤕","🤢","🤮","🤧","🥵","🥶","🥴","😵","🤯","🤠","🥳","😎","🤓","🧐","😕","😟","🙁","☹️","😮","😯","😲","😳","🥺","😦","😧","😨","😰","😥","😢","😭","😱","😖","😣","😞","😓","😩","😫","🥱","😤","😡","😠","🤬","😈","👿"] },
  { label: "Hands", emojis: ["👋","🤚","🖐","✋","🖖","👌","🤌","🤏","✌️","🤞","🤟","🤘","🤙","👈","👉","👆","🖕","👇","☝️","👍","👎","✊","👊","🤛","🤜","👏","🙌","👐","🤲","🤝","🙏","✍️","💅","🤳","💪","🦾","🦿","🦵","🦶","👂","🦻","👃","🧠","🦷","🦴","👀","👁","👅","👄"] },
  { label: "Hearts", emojis: ["❤️","🧡","💛","💚","💙","💜","🖤","🤍","🤎","❤️‍🔥","❤️‍🩹","💔","💕","💞","💓","💗","💖","💘","💝","💟","❣️","♥️","🫀"] },
  { label: "Nature", emojis: ["🌸","🌺","🌻","🌹","🌷","🌼","💐","🌱","🌿","☘️","🍀","🎋","🎍","🌾","🍁","🍂","🍃","🍄","🌰","🌊","🌬","🌀","🌈","☀️","🌤","⛅","🌥","☁️","🌦","🌧","⛈","🌩","🌨","❄️","☃️","⛄","🌪","🌫","🌊","🦋"] },
  { label: "Objects", emojis: ["💡","🔦","🕯","💰","💵","💸","💳","🪙","💹","📈","📉","📊","📋","🗂","📁","🔒","🔓","🔑","🔧","⚙️","🔗","🧰","⌛","⏳","⌚","⏰","💻","🖥","📱","📲","☎️","📞","📺","📷","📸","📹","🎥"] },
  { label: "Symbols", emojis: ["✅","❌","❓","❗","⭐","🌟","💫","✨","🔥","💥","❄️","🌈","♻️","🔁","🔄","⬆️","⬇️","⬅️","➡️","↩️","↪️","⚫","⚪","🔴","🟠","🟡","🟢","🔵","🟣","🔔","🔕","📣","📢","💬","💭","🎵","🎶","✔️","☑️"] },
];

type Convo = {
  clientId: string;
  founderName: string;
  businessName: string;
  lastMessage: { content: string; senderRole: string; createdAt: string } | null;
  unreadCount: number;
  lastClientActiveAt: string | null;
};

type Message = {
  id: string;
  content: string;
  senderRole: string;
  createdAt: string;
  attachmentUrl?: string | null;
  attachmentName?: string | null;
  read: boolean;
  reactions?: Record<string, string[]>;
  editedAt?: string | null;
};

function formatLastActive(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  const diffMs = Date.now() - d.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Active now";
  if (mins < 60) return `Active ${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `Active ${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return "Active yesterday";
  return `Active ${days}d ago`;
}

function SchedulerPicker({
  value,
  onChange,
  onSchedule,
  onCancel,
  canSchedule,
}: {
  value: string;
  onChange: (v: string) => void;
  onSchedule: () => void;
  onCancel: () => void;
  canSchedule: boolean;
}) {
  const now = new Date();
  const today = now.toISOString().split("T")[0];
  const tomorrow = new Date(now.getTime() + 86400000).toISOString().split("T")[0];
  const in2 = new Date(now.getTime() + 2 * 86400000).toISOString().split("T")[0];
  const in3 = new Date(now.getTime() + 3 * 86400000).toISOString().split("T")[0];

  const selectedDate = value ? value.split("T")[0] : "";
  const selectedTime = value ? value.split("T")[1]?.slice(0, 5) : "";

  function setDate(date: string) {
    const time = selectedTime || "09:00";
    onChange(`${date}T${time}`);
  }
  function setTime(time: string) {
    const date = selectedDate || today;
    onChange(`${date}T${time}`);
  }

  const quickDates = [
    { label: "Today", value: today },
    { label: "Tomorrow", value: tomorrow },
    { label: new Date(in2).toLocaleDateString("en-AU", { weekday: "short" }), value: in2 },
    { label: new Date(in3).toLocaleDateString("en-AU", { weekday: "short" }), value: in3 },
  ];

  const hours = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
  const mins = ["00", "15", "30", "45"];

  return (
    <div className="absolute bottom-full mb-2 right-0 bg-white border border-[#EDEBE6] rounded-2xl shadow-lg z-10 p-4 w-72">
      <p className="text-xs font-medium text-[#1A1917] mb-1">Deliver Later</p>
      <p className="text-[10px] text-[#b0a89e] mb-3">Pick a date and time to schedule this message.</p>

      {/* Quick date chips */}
      <div className="flex gap-1.5 mb-3">
        {quickDates.map((d) => (
          <button
            key={d.value}
            onClick={() => setDate(d.value)}
            className={`px-2.5 py-1 rounded-full text-[10px] transition-colors ${
              selectedDate === d.value
                ? "bg-[#1A1917] text-white"
                : "border border-[#EDEBE6] text-[#7a7268] hover:border-[#C8B89A]"
            }`}
          >
            {d.label}
          </button>
        ))}
      </div>

      {/* Custom date if not one of the quick ones */}
      <input
        type="date"
        value={selectedDate}
        min={today}
        onChange={(e) => setDate(e.target.value)}
        className="w-full text-xs border border-[#EDEBE6] rounded-xl px-3 py-2 focus:outline-none focus:border-[#C8B89A] text-[#1A1917] mb-3 bg-[#FAFAF8]"
      />

      {/* Time row */}
      <div className="flex gap-2 mb-4">
        <select
          value={selectedTime ? selectedTime.split(":")[0] : "09"}
          onChange={(e) => setTime(`${e.target.value}:${selectedTime ? selectedTime.split(":")[1] : "00"}`)}
          className="flex-1 text-xs border border-[#EDEBE6] rounded-xl px-3 py-2 focus:outline-none focus:border-[#C8B89A] text-[#1A1917] bg-[#FAFAF8]"
        >
          {hours.map((h) => (
            <option key={h} value={h}>{h}:00</option>
          ))}
        </select>
        <select
          value={selectedTime ? selectedTime.split(":")[1] : "00"}
          onChange={(e) => setTime(`${selectedTime ? selectedTime.split(":")[0] : "09"}:${e.target.value}`)}
          className="w-20 text-xs border border-[#EDEBE6] rounded-xl px-3 py-2 focus:outline-none focus:border-[#C8B89A] text-[#1A1917] bg-[#FAFAF8]"
        >
          {mins.map((m) => (
            <option key={m} value={m}>:{m}</option>
          ))}
        </select>
      </div>

      {value && (
        <p className="text-[10px] text-[#8C735A] mb-3">
          Sending {new Date(value).toLocaleString("en-AU", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
        </p>
      )}

      <div className="flex gap-2">
        <button
          onClick={onSchedule}
          disabled={!canSchedule}
          className="flex-1 py-2 rounded-xl bg-[#1A1917] text-white text-xs font-medium hover:bg-[#2C2520] transition-colors disabled:opacity-30"
        >
          Schedule
        </button>
        <button
          onClick={onCancel}
          className="px-3 py-2 rounded-xl border border-[#EDEBE6] text-xs text-[#7a7268] hover:bg-[#F5F3EF] transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

export function FounderMessagesView({
  conversations,
  activeClientId,
  activeMessages,
  activeClientName,
}: {
  conversations: Convo[];
  activeClientId: string | null;
  activeMessages: Message[];
  activeClientName: string | null;
}) {
  const router = useRouter();
  const [messages, setMessages] = useState(activeMessages);
  const [value, setValue] = useState("");
  const [sending, setSending] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const [emojiCategory, setEmojiCategory] = useState(0);
  const [showScheduler, setShowScheduler] = useState(false);
  const [scheduledDateTime, setScheduledDateTime] = useState("");
  const [scheduledConfirm, setScheduledConfirm] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; msgId: string | null; clientId: string } | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [, startTransition] = useTransition();

  // Voice memo
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [voiceDataUrl, setVoiceDataUrl] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const [state, formAction, pending] = useActionState(sendFounderMessageAction, {});

  useEffect(() => { setMessages(activeMessages); }, [activeClientId]);
  // Pick up new messages from the other person (after an auto-refresh) while keeping
  // any message we just sent that the server has not returned yet.
  useEffect(() => {
    setMessages((prev) => {
      const pendingMine = prev.filter(
        (m) =>
          m.id.startsWith("temp-") &&
          !activeMessages.some(
            (s) =>
              s.senderRole === m.senderRole &&
              s.content === m.content &&
              Math.abs(new Date(s.createdAt).getTime() - new Date(m.createdAt).getTime()) < 120000
          )
      );
      return [...activeMessages, ...pendingMine];
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeMessages]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);
  useEffect(() => { if (state.success) setValue(""); }, [state]);

  // Close context menu on click outside
  useEffect(() => {
    const handler = () => setContextMenu(null);
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, []);

  const formatTime = (date: string) =>
    new Date(date).toLocaleTimeString("en-AU", { hour: "2-digit", minute: "2-digit" });
  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric" });
  const formatRelative = (date: string) => {
    const d = new Date(date);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return formatTime(date);
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return d.toLocaleDateString("en-AU", { weekday: "short" });
    return d.toLocaleDateString("en-AU", { day: "numeric", month: "short" });
  };
  const fmtSecs = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  const grouped = messages.reduce<{ date: string; msgs: Message[] }[]>((acc, msg) => {
    const dateStr = formatDate(msg.createdAt);
    const last = acc[acc.length - 1];
    if (last?.date === dateStr) last.msgs.push(msg);
    else acc.push({ date: dateStr, msgs: [msg] });
    return acc;
  }, []);

  function toggleReaction(id: string, emoji: string) {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, reactions: applyToggle(m.reactions, emoji, "founder") } : m)));
    void toggleFounderReactionAction(id, emoji);
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if ((!value.trim() && !voiceDataUrl) || sending || !activeClientId) return;
    setSending(true);
    const text = value.trim();
    const attachment = voiceDataUrl;
    setValue("");
    setVoiceDataUrl(null);
    setMessages((prev) => [
      ...prev,
      {
        id: `temp-${Date.now()}`,
        content: text || "🎤 Voice message",
        senderRole: "founder",
        createdAt: new Date().toISOString(),
        attachmentUrl: attachment,
        attachmentName: attachment ? "voice-memo" : null,
        read: false,
      },
    ]);
    const fd = new FormData();
    fd.set("clientProfileId", activeClientId);
    fd.set("content", text);
    if (attachment) {
      fd.set("attachmentUrl", attachment);
      fd.set("attachmentName", "voice-memo");
    }
    await formAction(fd);
    setSending(false);
  }

  async function handleSchedule() {
    if (!activeClientId || !value.trim() || !scheduledDateTime) return;
    const text = value.trim();
    setValue("");
    setShowScheduler(false);
    await scheduleMessageAction(activeClientId, text, scheduledDateTime);
    const fmtDate = new Date(scheduledDateTime).toLocaleString("en-AU", {
      day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
    });
    setScheduledConfirm(`Scheduled for ${fmtDate}`);
    setTimeout(() => setScheduledConfirm(null), 4000);
  }

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm"
        : MediaRecorder.isTypeSupported("audio/mp4") ? "audio/mp4"
        : "audio/ogg";
      const mr = new MediaRecorder(stream, { mimeType });
      chunksRef.current = [];
      mr.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const reader = new FileReader();
        reader.onloadend = () => setVoiceDataUrl(reader.result as string);
        reader.readAsDataURL(blob);
        stream.getTracks().forEach(t => t.stop());
      };
      mr.start();
      mediaRecorderRef.current = mr;
      setRecording(true);
      setRecordSeconds(0);
      recordTimerRef.current = setInterval(() => {
        setRecordSeconds(s => { if (s >= 60) { stopRecording(); return s; } return s + 1; });
      }, 1000);
    } catch {
      alert("Microphone access is required to send voice messages.");
    }
  }

  function stopRecording() {
    mediaRecorderRef.current?.stop();
    if (recordTimerRef.current) clearInterval(recordTimerRef.current);
    setRecording(false);
  }

  function cancelVoice() {
    if (recording) stopRecording();
    setVoiceDataUrl(null);
    setRecordSeconds(0);
  }

  const activeConvo = conversations.find((c) => c.clientId === activeClientId);
  const lastActive = formatLastActive(activeConvo?.lastClientActiveAt ?? null);
  const [convoFilter, setConvoFilter] = useState<"all" | "unread">("all");
  const unreadCount = conversations.filter((c) => c.unreadCount > 0).length;
  const visibleConversations = convoFilter === "unread"
    ? conversations.filter((c) => c.unreadCount > 0)
    : conversations;

  return (
    <div className="flex h-[calc(100dvh-140px)] md:h-[calc(100vh-120px)] gap-0 overflow-hidden">
      {/* Left: conversation list */}
      <div className={`${activeClientId ? "hidden md:flex" : "flex"} w-full md:w-64 shrink-0 border-r border-[#EDEBE6] flex-col bg-[#FAFAF8]`}>
        <div className="flex border-b border-[#EDEBE6]">
          {(["all", "unread"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setConvoFilter(f)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-[10px] tracking-[0.12em] uppercase transition-colors ${
                convoFilter === f
                  ? "text-[#1A1917] border-b-2 border-[#1A1917] -mb-px"
                  : "text-[#b0a89e] hover:text-[#7a7268]"
              }`}
            >
              {f === "all" ? "All" : "Unread"}
              {f === "unread" && unreadCount > 0 && (
                <span className="w-3.5 h-3.5 rounded-full bg-[#C8B89A] text-white text-[8px] flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>
          ))}
        </div>
        <div className="flex-1 overflow-y-auto">
          {visibleConversations.length === 0 && (
            <p className="text-xs text-[#b0a89e] p-4">
              {convoFilter === "unread" ? "No unread messages." : "No clients yet."}
            </p>
          )}
          {visibleConversations.map((c) => {
            const active = c.clientId === activeClientId;
            return (
              <button
                key={c.clientId}
                onClick={() => router.push(`/inbox?client=${c.clientId}`)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  setContextMenu({ x: e.clientX, y: e.clientY, msgId: null, clientId: c.clientId });
                }}
                className={`w-full text-left px-4 py-3.5 border-b border-[#EDEBE6]/60 transition-colors ${
                  active ? "bg-[#EDE8E0]" : "hover:bg-[#F5F2ED]"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className={`text-xs truncate ${active ? "text-[#1A1917] font-medium" : "text-[#1A1917]"}`}>
                      {c.founderName}
                    </p>
                    <p className="text-[10px] text-[#b0a89e] truncate">{c.businessName}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    {c.lastMessage && (
                      <span className="text-[9px] text-[#b0a89e]">{formatRelative(c.lastMessage.createdAt)}</span>
                    )}
                    {c.unreadCount > 0 && (
                      <span className="w-4 h-4 rounded-full bg-[#C8B89A] text-[#FAFAF8] text-[9px] flex items-center justify-center">
                        {c.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
                {c.lastMessage && (
                  <p className="text-[10px] text-[#b0a89e] truncate mt-1 leading-4">
                    {c.lastMessage.senderRole === "founder" ? "You: " : ""}
                    {c.lastMessage.content}
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Right-click context menu on conversation */}
      {contextMenu && contextMenu.clientId && (
        <div
          className="fixed z-50 bg-white border border-[#EDEBE6] rounded-xl shadow-lg py-1 min-w-[180px]"
          style={{ top: contextMenu.y, left: contextMenu.x }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            className="w-full text-left px-4 py-2 text-xs text-[#1A1917] hover:bg-[#F5F3EF] transition-colors flex items-center gap-2"
            onClick={async () => {
              const clientId = contextMenu.clientId;
              setContextMenu(null);
              const res = await markConversationUnreadAction(clientId);
              if (!res.ok) {
                window.alert("This conversation has no messages from the client yet, so there is nothing to mark as unread.");
                return;
              }
              // Leave the conversation: an open conversation is marked read again each time it loads.
              router.push("/inbox");
              router.refresh();
            }}
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="6" cy="6" r="5" /><path d="M4 6h4M6 4v4" />
            </svg>
            Mark as unread
          </button>
          {contextMenu.msgId && (
            <button
              className="w-full text-left px-4 py-2 text-xs text-[#9B2335] hover:bg-[#FDF5F5] transition-colors flex items-center gap-2"
              onClick={() => {
                const msgId = contextMenu.msgId!;
                startTransition(async () => {
                  await deleteMessageForEveryoneAction(msgId);
                  setMessages((prev) => prev.filter((m) => m.id !== msgId));
                });
                setContextMenu(null);
              }}
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M2 3h8M5 3V2h2v1M4.5 9.5V5m3 4.5V5M3 3l.5 7h5L9 3" />
              </svg>
              Delete for everyone
            </button>
          )}
        </div>
      )}

      {/* Right: thread */}
      <div className={`${!activeClientId ? "hidden md:flex" : "flex"} flex-1 flex-col min-w-0 bg-[#FFFFFF]`}>
        {!activeClientId ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="w-10 h-10 rounded-full border border-dashed border-[#C8B89A]/50 mx-auto mb-3 flex items-center justify-center">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="#C8B89A" strokeWidth="1.2">
                  <path d="M7 1C3.69 1 1 3.35 1 6.25c0 1.57.74 2.98 1.93 3.96L2.5 13l2.87-1.44A6.4 6.4 0 007 11.5c3.31 0 6-2.35 6-5.25S10.31 1 7 1z" />
                </svg>
              </div>
              <p className="text-sm text-[#b0a89e]">Select a conversation</p>
            </div>
          </div>
        ) : (
          <>
            {/* Thread header */}
            <div className="px-4 md:px-6 py-3.5 border-b border-[#EDEBE6] flex items-center justify-between gap-3">
              <button type="button" onClick={() => router.push("/inbox")} className="md:hidden text-xs text-[#7a7268] border border-[#EDEBE6] rounded-lg px-3 py-1.5 shrink-0">Back</button>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-[#1A1917]">{activeClientName}</p>
                {lastActive && (
                  <p className="text-[10px] text-[#b0a89e] mt-0.5">{lastActive}</p>
                )}
              </div>
              <button
                type="button"
                onClick={async () => {
                  const res = await markConversationUnreadAction(activeClientId!);
                  if (!res.ok) {
                    window.alert("This conversation has no messages from the client yet, so there is nothing to mark as unread.");
                    return;
                  }
                  router.push("/inbox");
                  router.refresh();
                }}
                className="shrink-0 text-[11px] text-[#8C735A] hover:opacity-70 transition-opacity"
              >
                Mark unread
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-3 md:px-6 py-5 space-y-6 bg-[#FAFAF8]">
              {messages.length === 0 && (
                <div className="flex items-center justify-center h-full">
                  <p className="text-sm text-[#b0a89e]">No messages yet. Send the first one.</p>
                </div>
              )}
              {grouped.map(({ date, msgs }) => (
                <div key={date}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="flex-1 h-px bg-[#EDEBE6]" />
                    <span className="text-[10px] tracking-[0.1em] text-[#b0a89e]">{date}</span>
                    <div className="flex-1 h-px bg-[#EDEBE6]" />
                  </div>
                  <div className="space-y-3">
                    {msgs.map((msg) => {
                      const isFounder = msg.senderRole === "founder";
                      const isVoice = msg.attachmentName === "voice-memo" && msg.attachmentUrl;
                      return (
                        <div key={msg.id} className={`flex ${isFounder ? "justify-end" : "justify-start"}`}
                          onContextMenu={(e) => {
                            e.preventDefault();
                            setContextMenu({ x: e.clientX, y: e.clientY, msgId: msg.id, clientId: activeClientId! });
                          }}
                        >
                          <div className={`max-w-[85%] md:max-w-[72%] flex flex-col gap-1 ${isFounder ? "items-end" : "items-start"}`}>
                            <ReactableMessage
                              reactions={msg.reactions}
                              myRole="founder"
                              align={isFounder ? "right" : "left"}
                              disabled={msg.id.startsWith("temp-")}
                              onToggle={(emoji) => toggleReaction(msg.id, emoji)}
                            >
                            <div className={`px-4 py-3 text-sm leading-6 ${
                              isFounder
                                ? "bg-[#1A1917] text-[#FAFAF8] rounded-3xl"
                                : "bg-[#FFFFFF] border border-[#EDEBE6] text-[#1A1917] rounded-2xl"
                            }`}>
                              {isVoice ? (
                                <audio controls src={msg.attachmentUrl!} className="h-8 max-w-[200px]" style={{ minWidth: 160 }} />
                              ) : editingId === msg.id ? (
                                <div className="space-y-2 min-w-[240px]">
                                  <textarea
                                    value={editText}
                                    onChange={(e) => setEditText(e.target.value)}
                                    rows={3}
                                    autoFocus
                                    className="w-full rounded-xl bg-white text-[#1A1917] px-3 py-2 text-sm focus:outline-none resize-none"
                                  />
                                  <div className="flex justify-end gap-2">
                                    <button type="button" onClick={() => setEditingId(null)} className="text-xs text-[#b0a89e] hover:text-white">Cancel</button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const id = msg.id; const text = editText.trim();
                                        if (!text) return;
                                        startTransition(async () => {
                                          const r = await editFounderMessageAction(id, text);
                                          if (r.ok) setMessages((prev) => prev.map((x) => (x.id === id ? { ...x, content: text, editedAt: r.editedAt ?? new Date().toISOString() } : x)));
                                        });
                                        setEditingId(null);
                                      }}
                                      className="text-xs px-3 py-1 rounded-full bg-[#C8B89A] text-[#1A1917]"
                                    >Save</button>
                                  </div>
                                </div>
                              ) : (
                                msg.content
                              )}
                            </div>
                            </ReactableMessage>
                            <div className="flex items-center gap-1">
                              <span className="text-[10px] text-[#b0a89e]">{formatTime(msg.createdAt)}</span>
                              {msg.editedAt && <span className="text-[10px] text-[#b0a89e]">edited</span>}
                              {isFounder && !isVoice && !msg.id.startsWith("temp-") && editingId !== msg.id && (
                                <button type="button" onClick={() => { setEditingId(msg.id); setEditText(msg.content); }} className="text-[10px] text-[#b0a89e] hover:text-[#8C735A]">Edit</button>
                              )}
                              {/* Read receipt: only show on founder messages */}
                              {isFounder && (
                                <span className={`text-[10px] ${msg.read ? "text-[#2D6A4F]" : "text-[#b0a89e]"}`} title={msg.read ? "Read" : "Sent"}>
                                  {msg.read ? "✓✓" : "✓"}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>

            {/* Scheduled confirm toast */}
            {scheduledConfirm && (
              <div className="mx-6 mb-2 px-4 py-2 bg-[#E5F2EC] border border-[#2D6A4F]/20 rounded-xl text-xs text-[#2D6A4F] flex items-center gap-2">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <circle cx="6" cy="6" r="5"/><path d="M4 6l1.5 1.5L8 4"/>
                </svg>
                {scheduledConfirm}
              </div>
            )}

            {/* Compose */}
            <div className="border-t border-[#EDEBE6] px-4 py-3 bg-[#FFFFFF]">
              <div className="relative">
                {/* Emoji picker */}
                {showEmoji && (
                  <div className="absolute bottom-full mb-2 left-0 bg-white border border-[#EDEBE6] rounded-2xl shadow-lg z-10 w-80 overflow-hidden">
                    <div className="flex overflow-x-auto border-b border-[#EDEBE6] px-2 pt-2 gap-0.5">
                      {EMOJI_CATEGORIES.map((cat, i) => (
                        <button key={cat.label} type="button" onClick={() => setEmojiCategory(i)}
                          className={`shrink-0 px-2.5 py-1.5 text-[10px] tracking-wide rounded-t-lg transition-colors whitespace-nowrap ${
                            emojiCategory === i ? "bg-[#F5F0E8] text-[#8C735A] border-b-2 border-[#8C735A]" : "text-[#b0a89e] hover:text-[#1A1917]"
                          }`}>
                          {cat.label}
                        </button>
                      ))}
                    </div>
                    <div className="p-3 max-h-44 overflow-y-auto">
                      <div className="flex flex-wrap gap-0.5">
                        {EMOJI_CATEGORIES[emojiCategory].emojis.map((emoji) => (
                          <button key={emoji} type="button" onClick={() => {
                            const ta = textareaRef.current;
                            if (ta) {
                              const start = ta.selectionStart;
                              const end = ta.selectionEnd;
                              setValue(v => v.slice(0, start) + emoji + v.slice(end));
                              setTimeout(() => { ta.focus(); ta.setSelectionRange(start + emoji.length, start + emoji.length); }, 0);
                            } else { setValue(v => v + emoji); }
                            setShowEmoji(false);
                          }} className="text-xl hover:bg-[#F5F0E8] rounded-lg p-1 transition-colors leading-none">
                            {emoji}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Scheduler picker */}
                {showScheduler && (
                  <SchedulerPicker
                    value={scheduledDateTime}
                    onChange={setScheduledDateTime}
                    onSchedule={handleSchedule}
                    onCancel={() => setShowScheduler(false)}
                    canSchedule={!!scheduledDateTime && !!value.trim()}
                  />
                )}

                {/* Voice preview */}
                {voiceDataUrl && !recording && (
                  <div className="mb-2 flex items-center gap-3 px-3 py-2 bg-[#F5F3EF] rounded-xl border border-[#EDEBE6]">
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="#8C735A" strokeWidth="1.4">
                      <path d="M7 1a2 2 0 0 1 2 2v4a2 2 0 0 1-4 0V3a2 2 0 0 1 2-2z"/>
                      <path d="M11 7a4 4 0 0 1-8 0M7 11v2"/>
                    </svg>
                    <audio controls src={voiceDataUrl} className="h-7 flex-1" />
                    <button type="button" onClick={cancelVoice} className="text-[#b0a89e] hover:text-[#9B2335] transition-colors">
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M1 1l10 10M11 1L1 11"/></svg>
                    </button>
                  </div>
                )}

                {/* Recording indicator */}
                {recording && (
                  <div className="mb-2 flex items-center gap-3 px-3 py-2 bg-[#FBEAF0] rounded-xl border border-[#9B2335]/20">
                    <span className="w-2 h-2 rounded-full bg-[#9B2335] animate-pulse" />
                    <span className="text-xs text-[#9B2335] flex-1">Recording… {fmtSecs(recordSeconds)}</span>
                    <button type="button" onClick={stopRecording} className="text-xs text-[#9B2335] font-medium hover:opacity-70 transition-opacity">Stop</button>
                  </div>
                )}

                <form onSubmit={handleSend} className="flex items-end gap-2 bg-[#FAFAF8] px-2 py-2">
                  {/* Emoji button */}
                  <button type="button" onClick={() => { setShowEmoji(v => !v); setShowScheduler(false); }}
                    className="flex-shrink-0 text-[#b0a89e] hover:text-[#1A1917] transition-colors mb-0.5" aria-label="Emoji">
                    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4">
                      <circle cx="10" cy="10" r="8"/><path d="M7 11.5c.8 1.5 5.2 1.5 6 0"/>
                      <circle cx="7.5" cy="8.5" r="0.8" fill="currentColor" stroke="none"/>
                      <circle cx="12.5" cy="8.5" r="0.8" fill="currentColor" stroke="none"/>
                    </svg>
                  </button>

                  <textarea
                    ref={textareaRef}
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(e as unknown as React.FormEvent); }
                    }}
                    placeholder={voiceDataUrl ? "Add a caption… (optional)" : "Write a message…"}
                    rows={3}
                    className="flex-1 bg-white text-sm text-[#1A1917] placeholder:text-[#b0a89e] resize-none focus:outline-none leading-6 rounded-2xl px-4 py-2.5 border border-[#EDEBE6] focus:border-[#C8B89A]/60 transition-colors"
                    style={{ maxHeight: "160px", overflowY: "auto" }}
                  />

                  {/* Mic button */}
                  {!voiceDataUrl && (
                    <button type="button" onClick={recording ? stopRecording : startRecording}
                      className={`flex-shrink-0 mb-0.5 transition-colors ${recording ? "text-[#9B2335]" : "text-[#b0a89e] hover:text-[#1A1917]"}`}
                      aria-label={recording ? "Stop recording" : "Voice memo"}>
                      <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4">
                        <path d="M10 2a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3z"/>
                        <path d="M16 10a6 6 0 0 1-12 0M10 16v2"/>
                      </svg>
                    </button>
                  )}

                  {/* Deliver Later button */}
                  <button type="button" onClick={() => { setShowScheduler(v => !v); setShowEmoji(false); }}
                    className={`flex-shrink-0 mb-0.5 transition-colors ${showScheduler ? "text-[#8C735A]" : "text-[#b0a89e] hover:text-[#1A1917]"}`}
                    aria-label="Deliver later" title="Deliver later">
                    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4">
                      <circle cx="10" cy="10" r="8"/><path d="M10 6v4l2.5 2.5"/>
                    </svg>
                  </button>

                  {/* Send */}
                  <button type="submit" disabled={(!value.trim() && !voiceDataUrl) || sending || pending}
                    className="flex-shrink-0 w-8 h-8 rounded-full bg-[#1A1917] text-[#FAFAF8] flex items-center justify-center hover:bg-[#2C2520] transition-all disabled:opacity-30">
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <path d="M12 7L2 2l2 5-2 5 10-5z" fill="currentColor" />
                    </svg>
                  </button>
                </form>
              </div>
              <p className="text-[10px] text-[#b0a89e]/60 mt-1.5 px-1">Enter to send · Shift+Enter new line · Right-click conversation to mark unread</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
