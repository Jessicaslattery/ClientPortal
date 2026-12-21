"use client";

import { useState, useTransition, useActionState } from "react";
import { addCredentialAction, updateCredentialAction, deleteCredentialAction } from "@/app/(founder)/clients/[id]/credentials/actions";

type Credential = {
  id: string;
  platform: string;
  username: string;
  password: string;
  url: string | null;
  notes: string | null;
};

function EyeIcon({ open }: { open: boolean }) {
  return open ? (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.3">
      <path d="M1 7s2-4 6-4 6 4 6 4-2 4-6 4-6-4-6-4z"/>
      <circle cx="7" cy="7" r="1.5"/>
    </svg>
  ) : (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.3">
      <path d="M1 7s2-4 6-4 6 4 6 4-2 4-6 4-6-4-6-4z"/>
      <circle cx="7" cy="7" r="1.5"/>
      <line x1="2" y1="2" x2="12" y2="12"/>
    </svg>
  );
}

function CredentialRow({ cred, clientProfileId }: { cred: Credential; clientProfileId: string }) {
  const [showPass, setShowPass] = useState(false);
  const [editing, setEditing] = useState(false);
  const [, startTransition] = useTransition();
  const [state, action] = useActionState(updateCredentialAction, {});

  if (editing) {
    return (
      <form action={action} className="p-5 space-y-3 bg-[#FDFCF9] border-b border-[#EDEBE6]">
        <input type="hidden" name="id" value={cred.id} />
        <input type="hidden" name="clientProfileId" value={clientProfileId} />
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-[9px] tracking-[0.14em] uppercase text-[#b0a89e] block mb-1">Platform</label>
            <input name="platform" defaultValue={cred.platform} required
              className="w-full text-sm border border-[#EDEBE6] rounded-xl px-3 py-2 focus:outline-none focus:border-[#C8B89A] bg-white" />
          </div>
          <div>
            <label className="text-[9px] tracking-[0.14em] uppercase text-[#b0a89e] block mb-1">URL / Link</label>
            <input name="url" defaultValue={cred.url ?? ""} placeholder="https://"
              className="w-full text-sm border border-[#EDEBE6] rounded-xl px-3 py-2 focus:outline-none focus:border-[#C8B89A] bg-white" />
          </div>
          <div>
            <label className="text-[9px] tracking-[0.14em] uppercase text-[#b0a89e] block mb-1">Username / Email</label>
            <input name="username" defaultValue={cred.username} required
              className="w-full text-sm border border-[#EDEBE6] rounded-xl px-3 py-2 focus:outline-none focus:border-[#C8B89A] bg-white" />
          </div>
          <div>
            <label className="text-[9px] tracking-[0.14em] uppercase text-[#b0a89e] block mb-1">Password</label>
            <input name="password" defaultValue={cred.password} required
              className="w-full text-sm border border-[#EDEBE6] rounded-xl px-3 py-2 focus:outline-none focus:border-[#C8B89A] bg-white" />
          </div>
        </div>
        <div>
          <label className="text-[9px] tracking-[0.14em] uppercase text-[#b0a89e] block mb-1">Notes</label>
          <input name="notes" defaultValue={cred.notes ?? ""} placeholder="e.g. 2FA on phone"
            className="w-full text-sm border border-[#EDEBE6] rounded-xl px-3 py-2 focus:outline-none focus:border-[#C8B89A] bg-white" />
        </div>
        {state.error && <p className="text-xs text-red-500">{state.error}</p>}
        <div className="flex gap-2">
          <button type="submit" className="px-4 py-2 rounded-xl bg-[#1A1917] text-white text-xs">Save</button>
          <button type="button" onClick={() => setEditing(false)} className="px-4 py-2 rounded-xl border border-[#EDEBE6] text-xs text-[#7a7268]">Cancel</button>
        </div>
      </form>
    );
  }

  return (
    <div className="flex items-center gap-4 px-5 py-4 border-b border-[#EDEBE6] group">
      <div className="flex-1 min-w-0 grid grid-cols-3 gap-4">
        <div>
          <p className="text-[9px] tracking-[0.14em] uppercase text-[#b0a89e] mb-0.5">Platform</p>
          <p className="text-sm text-[#1A1917] font-[400]">{cred.platform}</p>
          {cred.url && (
            <a href={cred.url} target="_blank" rel="noopener noreferrer"
              className="text-[10px] text-[#8C735A] hover:underline truncate block max-w-[180px]">
              {cred.url.replace(/^https?:\/\//, "")}
            </a>
          )}
        </div>
        <div>
          <p className="text-[9px] tracking-[0.14em] uppercase text-[#b0a89e] mb-0.5">Username / Email</p>
          <p className="text-sm text-[#1A1917] font-mono select-all">{cred.username}</p>
        </div>
        <div>
          <p className="text-[9px] tracking-[0.14em] uppercase text-[#b0a89e] mb-0.5">Password</p>
          <div className="flex items-center gap-2">
            <p className="text-sm text-[#1A1917] font-mono select-all">
              {showPass ? cred.password : "••••••••"}
            </p>
            <button onClick={() => setShowPass((v) => !v)}
              className="text-[#b0a89e] hover:text-[#7a7268] transition-colors shrink-0">
              <EyeIcon open={showPass} />
            </button>
          </div>
          {cred.notes && <p className="text-[10px] text-[#b0a89e] mt-0.5">{cred.notes}</p>}
        </div>
      </div>
      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
        <button onClick={() => setEditing(true)}
          className="text-[10px] text-[#7a7268] hover:text-[#1A1917] px-3 py-1.5 rounded-lg border border-[#EDEBE6] hover:border-[#C8B89A] transition-colors">
          Edit
        </button>
        <button
          onClick={() => {
            if (confirm("Delete this credential?")) {
              startTransition(() => deleteCredentialAction(cred.id, clientProfileId));
            }
          }}
          className="text-[10px] text-[#9B2335] hover:text-[#7a1828] px-3 py-1.5 rounded-lg border border-transparent hover:border-[#F5CCCC] transition-colors">
          Delete
        </button>
      </div>
    </div>
  );
}

function AddForm({ clientProfileId, onDone }: { clientProfileId: string; onDone: () => void }) {
  const [state, action] = useActionState(addCredentialAction, {});

  if (state.success) {
    onDone();
    return null;
  }

  return (
    <form action={action} className="p-5 space-y-3 border-t border-[#EDEBE6] bg-[#FDFCF9]">
      <input type="hidden" name="clientProfileId" value={clientProfileId} />
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-[9px] tracking-[0.14em] uppercase text-[#b0a89e] block mb-1">Platform *</label>
          <input name="platform" required placeholder="e.g. Instagram, Meta Ads, Website"
            className="w-full text-sm border border-[#EDEBE6] rounded-xl px-3 py-2 focus:outline-none focus:border-[#C8B89A] bg-white" />
        </div>
        <div>
          <label className="text-[9px] tracking-[0.14em] uppercase text-[#b0a89e] block mb-1">URL / Login link</label>
          <input name="url" placeholder="https://"
            className="w-full text-sm border border-[#EDEBE6] rounded-xl px-3 py-2 focus:outline-none focus:border-[#C8B89A] bg-white" />
        </div>
        <div>
          <label className="text-[9px] tracking-[0.14em] uppercase text-[#b0a89e] block mb-1">Username / Email *</label>
          <input name="username" required placeholder="login@email.com"
            className="w-full text-sm border border-[#EDEBE6] rounded-xl px-3 py-2 focus:outline-none focus:border-[#C8B89A] bg-white" />
        </div>
        <div>
          <label className="text-[9px] tracking-[0.14em] uppercase text-[#b0a89e] block mb-1">Password *</label>
          <input name="password" required placeholder="password"
            className="w-full text-sm border border-[#EDEBE6] rounded-xl px-3 py-2 focus:outline-none focus:border-[#C8B89A] bg-white" />
        </div>
      </div>
      <div>
        <label className="text-[9px] tracking-[0.14em] uppercase text-[#b0a89e] block mb-1">Notes</label>
        <input name="notes" placeholder="e.g. 2FA on client's phone, shared with team"
          className="w-full text-sm border border-[#EDEBE6] rounded-xl px-3 py-2 focus:outline-none focus:border-[#C8B89A] bg-white" />
      </div>
      {state.error && <p className="text-xs text-red-500">{state.error}</p>}
      <div className="flex gap-2">
        <button type="submit" className="px-4 py-2 rounded-xl bg-[#1A1917] text-white text-xs tracking-[0.08em]">Save login</button>
        <button type="button" onClick={onDone} className="px-4 py-2 rounded-xl border border-[#EDEBE6] text-xs text-[#7a7268]">Cancel</button>
      </div>
    </form>
  );
}

export function ClientCredentials({ clientProfileId, credentials }: { clientProfileId: string; credentials: Credential[] }) {
  const [adding, setAdding] = useState(false);

  return (
    <div className="rounded-2xl border border-[#EDEBE6] overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#EDEBE6]">
        <h3 className="text-[10px] tracking-[0.15em] text-[#b0a89e]">Client Logins</h3>
        {!adding && (
          <button onClick={() => setAdding(true)}
            className="text-[10px] tracking-[0.1em] px-3 py-1.5 rounded-lg border border-[#EDEBE6] text-[#7a7268] hover:border-[#C8B89A] hover:text-[#1A1917] transition-colors">
            + Add login
          </button>
        )}
      </div>

      {credentials.length === 0 && !adding && (
        <div className="px-5 py-6 text-center">
          <p className="text-sm text-[#b0a89e]">No logins saved yet.</p>
          <button onClick={() => setAdding(true)}
            className="mt-2 text-xs text-[#8C735A] hover:underline">
            Add a client login →
          </button>
        </div>
      )}

      {credentials.map((cred) => (
        <CredentialRow key={cred.id} cred={cred} clientProfileId={clientProfileId} />
      ))}

      {adding && <AddForm clientProfileId={clientProfileId} onDone={() => setAdding(false)} />}
    </div>
  );
}
