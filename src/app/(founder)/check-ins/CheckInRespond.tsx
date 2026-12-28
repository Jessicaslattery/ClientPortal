"use client";

import { useRef, useState, useTransition } from "react";
import { sendFounderMessageAction } from "../inbox/actions";
import { addClientNoteAction, deleteClientNoteAction } from "./actions";

type Note = { id: string; body: string; createdAt: string };
type CheckInData = {
  id: string;
  completed: string;
  notCompleted: string;
  shifted: string;
  stuck: string;
  energyScore: number;
  energyNote: string | null;
  bottleneck: string | null;
  clientExperience: string | null;
};

function Row({ label, value }: { label: string; value?: string | null }) {
  if (!value?.trim()) return null;
  return (
    <div>
      <p className="text-[9px] tracking-[0.15em] uppercase text-[#b0a89e]">{label}</p>
      <p className="text-sm text-[#1A1917] whitespace-pre-wrap leading-6">{value}</p>
    </div>
  );
}

export function CheckInRespond({ clientId, checkIn, notes, answers = [] }: { clientId: string; checkIn: CheckInData; notes: Note[]; answers?: { label: string; value: string }[] }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [voice, setVoice] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [secs, setSecs] = useState(0);
  const [status, setStatus] = useState("");
  const [note, setNote] = useState("");
  const [localNotes, setLocalNotes] = useState<Note[]>(notes);
  const [pending, start] = useTransition();
  const mr = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  async function startRec() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : MediaRecorder.isTypeSupported("audio/mp4") ? "audio/mp4" : "audio/ogg";
      const rec = new MediaRecorder(stream, { mimeType: mime });
      chunks.current = [];
      rec.ondataavailable = (e) => { if (e.data.size > 0) chunks.current.push(e.data); };
      rec.onstop = () => {
        const reader = new FileReader();
        reader.onloadend = () => setVoice(reader.result as string);
        reader.readAsDataURL(new Blob(chunks.current, { type: mime }));
        stream.getTracks().forEach((t) => t.stop());
      };
      rec.start();
      mr.current = rec;
      setRecording(true);
      setSecs(0);
      timer.current = setInterval(() => setSecs((s) => { if (s >= 120) { stopRec(); return s; } return s + 1; }), 1000);
    } catch {
      setStatus("Allow microphone access to record a voice memo.");
    }
  }
  function stopRec() {
    mr.current?.stop();
    if (timer.current) clearInterval(timer.current);
    setRecording(false);
  }

  function send() {
    if (!text.trim() && !voice) return;
    const fd = new FormData();
    fd.set("clientProfileId", clientId);
    fd.set("content", text.trim());
    if (voice) { fd.set("attachmentUrl", voice); fd.set("attachmentName", "voice-memo"); }
    start(async () => {
      const r = await sendFounderMessageAction({}, fd);
      if (r.error) { setStatus(r.error); return; }
      setText(""); setVoice(null); setStatus("Sent to their messages");
    });
  }

  function saveNote() {
    const body = note.trim();
    if (!body) return;
    start(async () => {
      const r = await addClientNoteAction(clientId, body, checkIn.id);
      if (r.error) { setStatus(r.error); return; }
      setLocalNotes((n) => [{ id: `new-${Date.now()}`, body, createdAt: new Date().toISOString() }, ...n]);
      setNote("");
      setStatus("Note saved to their profile");
    });
  }

  return (
    <div className="w-full">
      <button onClick={() => setOpen(!open)} className="px-3 py-1.5 rounded-xl border border-[#EDEBE6] text-[#1A1917] text-[10px] tracking-[0.08em] hover:border-[#C8B89A]">
        {open ? "Close" : "View and respond"}
      </button>
      {open && (
        <div className="mt-4 w-full basis-full space-y-5 rounded-2xl bg-[#FAFAF8] border border-[#EDEBE6] p-5 text-left">
          {answers.length > 0 ? (
            <div className="space-y-3">
              {answers.map((a) => (
                <Row key={a.label} label={a.label} value={a.value} />
              ))}
            </div>
          ) : (
          <div className="space-y-3">
            <Row label="Completed" value={checkIn.completed} />
            <Row label="Not completed" value={checkIn.notCompleted} />
            <Row label="What shifted" value={checkIn.shifted} />
            <Row label="Stuck on" value={checkIn.stuck} />
            <Row label="Energy" value={`${checkIn.energyScore}/10${checkIn.energyNote ? `. ${checkIn.energyNote}` : ""}`} />
            <Row label="Bottleneck" value={checkIn.bottleneck} />
            <Row label="Client experience" value={checkIn.clientExperience} />
          </div>
          )}

          <div className="border-t border-[#EDEBE6] pt-4 space-y-2">
            <p className="text-[10px] tracking-[0.15em] uppercase text-[#7a7268]">Reply to client</p>
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} placeholder="Write a message, goes straight to their Messages" className="w-full rounded-xl border border-[#EDEBE6] bg-white px-3 py-2 text-sm" />
            {voice && !recording && (
              <div className="flex items-center gap-2">
                <audio controls src={voice} className="h-8 flex-1" />
                <button onClick={() => setVoice(null)} className="text-xs text-[#b0a89e] hover:text-[#9B2335]">Discard</button>
              </div>
            )}
            <div className="flex items-center gap-2">
              {recording ? (
                <button onClick={stopRec} className="px-3 py-1.5 rounded-xl bg-[#9B2335] text-white text-xs">Stop ({secs}s)</button>
              ) : (
                <button onClick={startRec} className="px-3 py-1.5 rounded-xl border border-[#EDEBE6] text-xs">🎤 Record voice memo</button>
              )}
              <button onClick={send} disabled={pending || recording || (!text.trim() && !voice)} className="px-4 py-1.5 rounded-xl bg-[#1A1917] text-white text-xs disabled:opacity-40">
                {pending ? "Sending..." : "Send"}
              </button>
            </div>
          </div>

          <div className="border-t border-[#EDEBE6] pt-4 space-y-2">
            <p className="text-[10px] tracking-[0.15em] uppercase text-[#7a7268]">Note to self (only you see this, saved on their profile)</p>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} placeholder="e.g. raise pricing on next call" className="w-full rounded-xl border border-[#EDEBE6] bg-white px-3 py-2 text-sm" />
            <button onClick={saveNote} disabled={pending || !note.trim()} className="px-4 py-1.5 rounded-xl border border-[#1A1917] text-[#1A1917] text-xs disabled:opacity-40">Save note</button>
            {localNotes.length > 0 && (
              <div className="space-y-1.5 pt-1">
                {localNotes.map((n) => (
                  <div key={n.id} className="flex items-start gap-2 text-xs text-[#1A1917]">
                    <span className="flex-1 whitespace-pre-wrap">
                      {n.body} <span className="text-[#b0a89e]">{new Date(n.createdAt).toLocaleDateString("en-AU", { day: "numeric", month: "short" })}</span>
                    </span>
                    {!n.id.startsWith("new-") && (
                      <button onClick={() => { setLocalNotes((l) => l.filter((x) => x.id !== n.id)); void deleteClientNoteAction(n.id); }} className="text-[#b0a89e] hover:text-[#9B2335]">Delete</button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
          {status && <p className="text-xs text-[#7a7268]">{status}</p>}
        </div>
      )}
    </div>
  );
}
