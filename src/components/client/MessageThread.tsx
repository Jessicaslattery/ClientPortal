"use client";

import { useState, useRef, useEffect } from "react";
import { sendMessage } from "@/app/(client)/messages/actions";
import { toggleReactionAction } from "@/app/(client)/messages/react-action";

const EMOJI_CATEGORIES: { label: string; emojis: string[] }[] = [
  { label: "Recent", emojis: ["😊","😂","🙏","❤️","🔥","✅","👍","🎉","😍","🤔","💪","🙌"] },
  { label: "Faces", emojis: ["😀","😃","😄","😁","😆","😅","😂","🤣","😊","😇","🙂","🙃","😉","😌","😍","🥰","😘","😗","😙","😚","😋","😛","😜","🤪","😝","🤑","🤗","🤭","🤫","🤔","🤐","🤨","😐","😑","😶","😏","😒","🙄","😬","🤥","😔","😪","🤤","😴","😷","🤒","🤕","🤢","🤮","🤧","🥵","🥶","🥴","😵","🤯","🤠","🥳","😎","🤓","🧐","😕","😟","🙁","☹️","😮","😯","😲","😳","🥺","😦","😧","😨","😰","😥","😢","😭","😱","😖","😣","😞","😓","😩","😫","🥱","😤","😡","😠","🤬","😈","👿"] },
  { label: "Hands", emojis: ["👋","🤚","🖐","✋","🖖","👌","🤌","🤏","✌️","🤞","🤟","🤘","🤙","👈","👉","👆","🖕","👇","☝️","👍","👎","✊","👊","🤛","🤜","👏","🙌","👐","🤲","🤝","🙏","✍️","💅","🤳","💪","🦾","🦿","🦵","🦶","👂","🦻","👃","🫀","🫁","🧠","🦷","🦴","👀","👁","👅","👄"] },
  { label: "Hearts", emojis: ["❤️","🧡","💛","💚","💙","💜","🖤","🤍","🤎","❤️‍🔥","❤️‍🩹","💔","💕","💞","💓","💗","💖","💘","💝","💟","❣️","♥️","🫀"] },
  { label: "Nature", emojis: ["🌸","🌺","🌻","🌹","🌷","🌼","💐","🌱","🌿","☘️","🍀","🎋","🎍","🌾","🍁","🍂","🍃","🍄","🌰","🌊","🌬","🌀","🌈","☀️","🌤","⛅","🌥","☁️","🌦","🌧","⛈","🌩","🌨","❄️","☃️","⛄","🌪","🌫","🌊","🐾","🦋","🐛","🐌","🐜","🐝","🪲","🐞","🦗","🕷","🦎","🐍","🦕","🦖","🐸","🐊","🐢","🦑","🐙","🦀","🦞","🦐","🦪","🐡","🐠","🐟","🐬","🐳","🐋","🦈"] },
  { label: "Food", emojis: ["🍎","🍊","🍋","🍇","🍓","🫐","🍈","🍑","🍒","🍍","🥭","🍌","🍉","🍐","🍏","🥝","🍅","🫒","🥥","🥑","🍆","🥔","🥕","🌽","🌶","🫑","🥦","🥬","🥒","🧄","🧅","🍞","🥐","🥖","🫓","🥨","🥯","🧀","🥚","🍳","🧈","🥞","🧇","🥓","🥩","🍗","🍖","🌭","🍔","🍟","🍕","🫔","🌮","🌯","🥙","🧆","🥚","🍱","🍘","🍙","🍚","🍛","🍜","🍝","🍠","🍢","🍣","🍤","🍥","🥮","🍡","🥟","🥠","🥡","🍦","🍧","🍨","🍩","🍪","🎂","🍰","🧁","🥧","🍫","🍬","🍭","🍮","🍯","🍷","🍸","🍹","🧃","🥤","🧋","☕","🫖","🍵"] },
  { label: "Activity", emojis: ["⚽","🏀","🏈","⚾","🎾","🏐","🏉","🎱","🏓","🏸","🥅","⛳","🏹","🎣","🤿","🥊","🥋","⛸","🎿","🛷","🏋️","🤸","⛹️","🤺","🏇","🏊","🚣","🧗","🚵","🚴","🏆","🥇","🥈","🥉","🎖","🎪","🎭","🎨","🖼","🎰","🎲","🧩","🪀","🪁","🎳","🎯","🎸","🎹","🥁","🎷","🎺","🎻","🪕","🎤","🎧","🎼","🎹","🎬","🎥","📽","🎞"] },
  { label: "Travel", emojis: ["🚀","✈️","🚁","🛸","🛩","🚂","🚃","🚄","🚅","🚆","🚇","🚈","🚉","🚊","🚝","🚞","🚋","🚌","🚍","🚎","🚐","🚑","🚒","🚓","🚔","🚕","🚖","🚗","🚘","🚙","🛻","🚚","🚛","🚜","🏎","🏍","🛵","🛺","🚲","🛴","🛹","🛼","🚏","🛣","🛤","⛽","🚨","🚥","🚦","🛑","🚧","⚓","🛟","⛵","🚤","🛥","🛳","⛴","🚢","🗺","🧭","🌍","🌎","🌏","🏔","⛰","🌋","🗻","🏕","🏖","🏜","🏝","🏞","🏟","🏛","🏗","🧱","🏘","🏚","🏠","🏡","🏢","🏣","🏤","🏥","🏦","🏨","🏩","🏪","🏫","🏬","🏭","🏯","🏰","💒","🗼","🗽","⛪","🕌","🛕","🕍","⛩","🕋","⛲","⛺","🌁","🌃","🏙","🌄","🌅","🌆","🌇","🌉","♨️","🌌","🌠"] },
  { label: "Objects", emojis: ["💡","🔦","🕯","🪔","🧯","🛢","💰","💴","💵","💶","💷","💸","💳","🪙","💹","📈","📉","📊","📋","🗂","📁","📂","🗃","🗄","🗑","🔒","🔓","🔏","🔐","🔑","🗝","🔨","🪓","⛏","⚒","🛠","🗡","⚔","🛡","🪚","🔧","🪛","🔩","⚙️","🗜","⚖️","🦯","🔗","⛓","🪝","🧲","🪜","🧰","🧲","🪤","🗺","⌛","⏳","⌚","⏰","⏱","⏲","🕰","📡","🔋","🔌","💻","🖥","🖨","⌨️","🖱","🖲","💾","💿","📀","📱","📲","☎️","📞","📟","📠","📺","📻","🧭","⏱","🕰","⏰","📷","📸","📹","🎥","📽","🎞","📞","☎️","📟","📠"] },
  { label: "Symbols", emojis: ["✅","❌","❓","❗","⭐","🌟","💫","✨","🔥","💥","❄️","🌈","♻️","🔁","🔂","▶️","⏸","⏹","⏺","⏭","⏮","⏩","⏪","🔀","🔃","🔄","⬆️","⬇️","⬅️","➡️","↗️","↘️","↙️","↖️","↕️","↔️","↩️","↪️","⤴️","⤵️","🔝","🔙","🔚","🔛","🔜","▪️","▫️","◾","◽","◼️","◻️","⚫","⚪","🟤","🔴","🟠","🟡","🟢","🔵","🟣","🔺","🔻","🔸","🔹","🔶","🔷","🔱","🔰","✳️","❇️","💠","Ⓜ️","🌀","💤","🆕","🆒","🆓","🆙","🆗","🆖","🆘","🆔","🆚","💟","♾","🔔","🔕","🔊","🔉","🔈","🔇","🔔","📣","📢","💬","💭","🗯","♩","♪","♫","♬","🎵","🎶","〽️","✔️","☑️","🔲","🔳","▶️","◀️","🔼","🔽"] },
];

const QUICK_REACTIONS = ["❤️", "😂", "👍", "🔥", "😮", "🙏"];

type Message = {
  id: string;
  content: string;
  senderRole: string;
  createdAt: Date;
  attachmentUrl: string | null;
  attachmentName: string | null;
  reactions: Record<string, string[]>;
};

export function MessageThread({
  messages: initialMessages,
  clientProfileId,
}: {
  messages: Message[];
  clientProfileId: string;
}) {
  const [messages, setMessages] = useState(initialMessages);
  const [value, setValue] = useState("");
  const [sending, setSending] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const [emojiCategory, setEmojiCategory] = useState(0);
  // Voice memo state
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [voiceDataUrl, setVoiceDataUrl] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if ((!value.trim() && !voiceDataUrl) || sending) return;
    setSending(true);
    const text = value.trim();
    const attachment = voiceDataUrl;
    setValue("");
    setVoiceDataUrl(null);

    const optimistic: Message = {
      id: `temp-${Date.now()}`,
      content: text || "🎤 Voice message",
      senderRole: "client",
      createdAt: new Date(),
      attachmentUrl: attachment,
      attachmentName: attachment ? "voice-memo" : null,
      reactions: {},
    };
    setMessages((prev) => [...prev, optimistic]);

    await sendMessage(text, clientProfileId, attachment ?? undefined, attachment ? "voice-memo" : undefined);
    setSending(false);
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
        setRecordSeconds(s => {
          if (s >= 60) { stopRecording(); return s; }
          return s + 1;
        });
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

  const formatTime = (date: Date) =>
    new Date(date).toLocaleTimeString("en-AU", { hour: "2-digit", minute: "2-digit" });

  const formatDate = (date: Date) =>
    new Date(date).toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric" });

  const grouped = messages.reduce<{ date: string; messages: Message[] }[]>(
    (acc, msg) => {
      const dateStr = formatDate(msg.createdAt);
      const last = acc[acc.length - 1];
      if (last?.date === dateStr) last.messages.push(msg);
      else acc.push({ date: dateStr, messages: [msg] });
      return acc;
    }, []
  );

  const fmtSecs = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  return (
    <div className="flex flex-col rounded-2xl border border-[#EDEBE6] overflow-hidden bg-[#FFFFFF]" style={{ height: "calc(100vh - 200px)" }}>
      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 bg-[#FAFAF8]">
        {messages.length === 0 && (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="w-10 h-10 rounded-full border border-dashed border-[#C8B89A]/50 mx-auto mb-3 flex items-center justify-center">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="#C8B89A" strokeWidth="1.2">
                  <path d="M7 1C3.69 1 1 3.35 1 6.25c0 1.57.74 2.98 1.93 3.96L2.5 13l2.87-1.44A6.4 6.4 0 007 11.5c3.31 0 6-2.35 6-5.25S10.31 1 7 1z" />
                </svg>
              </div>
              <p className="text-sm text-[#b0a89e]">No messages yet.</p>
              <p className="text-xs text-[#b0a89e]/70 mt-0.5">Start the conversation below.</p>
            </div>
          </div>
        )}

        {grouped.map(({ date, messages: dayMsgs }) => (
          <div key={date}>
            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1 h-px bg-[#EDEBE6]" />
              <span className="text-[10px] tracking-[0.1em] uppercase text-[#b0a89e]">{date}</span>
              <div className="flex-1 h-px bg-[#EDEBE6]" />
            </div>
            <div className="space-y-4">
              {dayMsgs.map((msg) => {
                const isClient = msg.senderRole === "client";
                const isVoice = msg.attachmentName === "voice-memo" && msg.attachmentUrl;
                const msgReactions = msg.reactions ?? {};
                const hasReactions = Object.keys(msgReactions).length > 0;
                return (
                  <div key={msg.id} className={`group flex ${isClient ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[72%] ${isClient ? "items-end" : "items-start"} flex flex-col gap-1`}>
                      <div className="relative">
                        <div className={`px-4 py-3 text-sm leading-6 ${
                          isClient
                            ? "bg-[#C8B89A]/15 rounded-2xl border border-[#C8B89A]/20 text-[#1A1917]"
                            : "rounded-2xl bg-[#FFFFFF] border border-[#EDEBE6] text-[#1A1917]"
                        }`}>
                          {isVoice ? (
                            <audio controls src={msg.attachmentUrl!} className="h-8 max-w-[200px]" style={{ minWidth: 160 }} />
                          ) : (
                            <>
                              {msg.content}
                              {msg.attachmentName && msg.attachmentName !== "voice-memo" && (
                                <div className="mt-2 pt-2 border-t border-current/20">
                                  <a href={msg.attachmentUrl ?? "#"} className="text-xs text-[#C8B89A] hover:opacity-70">
                                    📎 {msg.attachmentName}
                                  </a>
                                </div>
                              )}
                            </>
                          )}
                        </div>
                        {/* Quick reaction bar — appears on hover */}
                        <div className={`absolute ${isClient ? "right-0" : "left-0"} -bottom-3 opacity-0 group-hover:opacity-100 transition-opacity z-10 flex gap-0.5 bg-white border border-[#EDEBE6] rounded-full px-2 py-1 shadow-sm`}>
                          {QUICK_REACTIONS.map((e) => (
                            <button
                              key={e}
                              onClick={() => toggleReactionAction(msg.id, e)}
                              className="text-base leading-none hover:scale-125 transition-transform"
                              title={e}
                            >
                              {e}
                            </button>
                          ))}
                        </div>
                      </div>
                      {/* Reaction chips */}
                      {hasReactions && (
                        <div className={`flex flex-wrap gap-1 ${isClient ? "justify-end" : "justify-start"} mt-1`}>
                          {Object.entries(msgReactions).map(([emoji, users]) => users.length > 0 && (
                            <button
                              key={emoji}
                              onClick={() => toggleReactionAction(msg.id, emoji)}
                              className={`flex items-center gap-0.5 text-xs rounded-full px-2 py-0.5 border transition-colors ${
                                users.includes("client")
                                  ? "bg-[#C8B89A]/20 border-[#C8B89A]/40 text-[#8C735A]"
                                  : "bg-[#F5F3EF] border-[#EDEBE6] text-[#7a7268]"
                              }`}
                            >
                              {emoji} {users.length > 1 ? users.length : ""}
                            </button>
                          ))}
                        </div>
                      )}
                      <span className="text-[10px] text-[#b0a89e]">{formatTime(msg.createdAt)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Compose area */}
      <div className="border-t border-[#EDEBE6] px-4 py-3 bg-[#FFFFFF]">
        <div className="relative">
          {/* Emoji picker */}
          {showEmoji && (
            <div className="absolute bottom-full mb-2 left-0 bg-white border border-[#EDEBE6] rounded-2xl shadow-lg z-10 w-80 overflow-hidden">
              {/* Category tabs */}
              <div className="flex overflow-x-auto border-b border-[#EDEBE6] px-2 pt-2 gap-0.5">
                {EMOJI_CATEGORIES.map((cat, i) => (
                  <button
                    key={cat.label}
                    type="button"
                    onClick={() => setEmojiCategory(i)}
                    className={`shrink-0 px-2.5 py-1.5 text-[10px] tracking-wide rounded-t-lg transition-colors whitespace-nowrap ${
                      emojiCategory === i
                        ? "bg-[#F5F0E8] text-[#8C735A] border-b-2 border-[#8C735A]"
                        : "text-[#b0a89e] hover:text-[#1A1917]"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
              {/* Emoji grid */}
              <div className="p-3 max-h-44 overflow-y-auto">
                <div className="flex flex-wrap gap-0.5">
                  {EMOJI_CATEGORIES[emojiCategory].emojis.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => {
                        const ta = textareaRef.current;
                        if (ta) {
                          const start = ta.selectionStart;
                          const end = ta.selectionEnd;
                          setValue(v => v.slice(0, start) + emoji + v.slice(end));
                          setTimeout(() => { ta.focus(); ta.setSelectionRange(start + emoji.length, start + emoji.length); }, 0);
                        } else {
                          setValue(v => v + emoji);
                        }
                        setShowEmoji(false);
                      }}
                      className="text-xl hover:bg-[#F5F0E8] rounded-lg p-1 transition-colors leading-none"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            </div>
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
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M1 1l10 10M11 1L1 11"/>
                </svg>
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
            <button
              type="button"
              onClick={() => setShowEmoji(v => !v)}
              className="flex-shrink-0 text-[#b0a89e] hover:text-[#1A1917] transition-colors mb-0.5"
              aria-label="Emoji"
            >
              <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4">
                <circle cx="10" cy="10" r="8"/>
                <path d="M7 11.5c.8 1.5 5.2 1.5 6 0"/>
                <circle cx="7.5" cy="8.5" r="0.8" fill="currentColor" stroke="none"/>
                <circle cx="12.5" cy="8.5" r="0.8" fill="currentColor" stroke="none"/>
              </svg>
            </button>

            <textarea
              ref={textareaRef}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend(e as unknown as React.FormEvent);
                }
              }}
              placeholder={voiceDataUrl ? "Add a caption… (optional)" : "Write a message…"}
              rows={3}
              className="flex-1 bg-white text-sm text-[#1A1917] placeholder:text-[#b0a89e] resize-none focus:outline-none leading-6 rounded-2xl px-4 py-2.5 border border-[#EDEBE6] focus:border-[#C8B89A]/60 transition-colors"
              style={{ maxHeight: "160px", overflowY: "auto" }}
            />

            {/* Mic button */}
            {!voiceDataUrl && (
              <button
                type="button"
                onClick={recording ? stopRecording : startRecording}
                className={`flex-shrink-0 mb-0.5 transition-colors ${recording ? "text-[#9B2335]" : "text-[#b0a89e] hover:text-[#1A1917]"}`}
                aria-label={recording ? "Stop recording" : "Voice memo"}
              >
                <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4">
                  <path d="M10 2a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3z"/>
                  <path d="M16 10a6 6 0 0 1-12 0M10 16v2"/>
                </svg>
              </button>
            )}

            {/* Send button */}
            <button
              type="submit"
              disabled={(!value.trim() && !voiceDataUrl) || sending}
              className="flex-shrink-0 w-8 h-8 rounded-full bg-[#1A1917] text-[#FAFAF8] flex items-center justify-center hover:bg-[#2C2520] transition-all disabled:opacity-30 disabled:cursor-default"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M12 7L2 2l2 5-2 5 10-5z" fill="currentColor" />
              </svg>
            </button>
          </form>
        </div>
        <p className="text-[10px] text-[#b0a89e]/60 mt-1.5 px-1">Press Enter to send · Shift+Enter for new line</p>
      </div>
    </div>
  );
}
