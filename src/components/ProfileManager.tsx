"use client";

import { useState } from "react";
import type { DashboardData } from "./Dashboard";
import { api } from "@/lib/api";

export default function ProfileManager({ data, onRefresh }: { data: DashboardData; onRefresh: () => Promise<void> }) {
  const [show, setShow] = useState(false);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function sw(id: number) {
    setBusy(true);
    try { await api("/api/profiles", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ profileId: id }) }); await onRefresh(); }
    catch { setErr("Failed"); } finally { setBusy(false); }
  }
  async function create() {
    if (!name.trim()) return; setBusy(true); setErr(null);
    try { const r = await api("/api/profiles", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: name.trim() }) });
      const j = await r.json(); if (!r.ok) { setErr(j.error); return; } setName(""); setShow(false); await onRefresh();
    } catch { setErr("Failed"); } finally { setBusy(false); }
  }
  async function del(id: number) {
    if (!confirm("Delete this save slot permanently?")) return; setBusy(true);
    try { await api(`/api/profiles?profileId=${id}`, { method: "DELETE" }); await onRefresh(); }
    catch { setErr("Failed"); } finally { setBusy(false); }
  }

  return (
    <div className="vi-card p-7">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xs font-black vi-gradient-text uppercase tracking-[0.25em]">💾 Save Profiles</h3>
        <button onClick={() => setShow(!show)} className="text-[11px] vi-btn-outline px-4 py-2 rounded-xl">{show ? "Cancel" : "+ New"}</button>
      </div>
      {show && (<div className="mb-6 flex gap-3">
        <input type="text" placeholder="Profile name..." value={name} onChange={(e) => setName(e.target.value)} className="text-input flex-1" maxLength={50} />
        <button onClick={create} disabled={busy || !name.trim()} className="vi-btn px-5 py-3 rounded-2xl text-xs"><span>Create</span></button>
      </div>)}
      {err && <p className="text-xs text-vi-red mb-4">⚠️ {err}</p>}
      <div className="space-y-3">
        {data.profiles.map((p) => (
          <div key={p.id} className={`flex items-center justify-between p-5 rounded-2xl border ${p.isActive ? "bg-vi-pink/8 border-vi-pink/25" : "bg-white/[0.02] border-white/5"}`}>
            <div className="flex items-center gap-3">
              <div className={`w-3.5 h-3.5 rounded-full ${p.isActive ? "bg-vi-pink shadow-[0_0_12px_#FF1E9099]" : "bg-white/15"}`} />
              <div><p className={`text-sm font-bold ${p.isActive ? "text-vi-pink" : "text-vi-text-dim"}`}>{p.name}</p>
                <p className="text-[10px] text-vi-text-muted/60 mt-1">{p.isActive ? "Active" : "Inactive"}</p></div>
            </div>
            {!p.isActive && (<div className="flex items-center gap-2">
              <button onClick={() => sw(p.id)} disabled={busy} className="text-[10px] vi-btn-outline px-3 py-1.5 rounded-xl">Switch</button>
              <button onClick={() => del(p.id)} disabled={busy} className="text-[10px] text-vi-red/50 hover:text-vi-red px-2 py-1">✕</button>
            </div>)}
          </div>
        ))}
      </div>
    </div>
  );
}
