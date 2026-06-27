"use client";

import { useState } from "react";
import type { DashboardData } from "./Dashboard";
import { api } from "@/lib/api";
import QuoteCard from "./QuoteCard";

export default function SettingsPanel({ data, onRefresh }: { data: DashboardData; onRefresh: () => Promise<void> }) {
  const [rOn, setROn] = useState(data.preferences.reminderEnabled);
  const [rTime, setRTime] = useState(data.preferences.reminderTime);
  const [dg, setDg] = useState(String(data.preferences.dailySavingsTarget));
  const [tg, setTg] = useState(String(data.preferences.totalTarget));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function save() {
    setSaving(true); setSaved(false);
    try { await api("/api/preferences", { method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reminderEnabled: rOn, reminderTime: rTime, dailySavingsTarget: parseFloat(dg) || 100, totalTarget: parseFloat(tg) || 7499 }) });
      await onRefresh(); setSaved(true); setTimeout(() => setSaved(false), 2500);
    } catch { /* */ } finally { setSaving(false); }
  }

  return (
    <div className="space-y-8">
      <div><h2 className="text-2xl font-black text-white"><span className="vi-gradient-text">Settings</span></h2>
        <p className="text-sm text-vi-text-muted mt-2">Manage your grind</p></div>

      <div className="vi-card p-7">
        <h3 className="text-[10px] font-black vi-gradient-text uppercase tracking-[0.25em] mb-5">👤 Player</h3>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-vi-pink to-vi-coral flex items-center justify-center text-white text-2xl font-black shadow-lg shadow-vi-pink/30">{(data.user.name||"P")[0]}</div>
          <div><p className="text-white font-bold text-lg">{data.user.name||"Player"}</p><p className="text-sm text-vi-text-muted mt-1">GTA VI Grinder 🌴</p></div>
        </div>
      </div>

      <div className="vi-card p-7 space-y-7">
        <h3 className="text-[10px] font-black vi-gradient-text uppercase tracking-[0.25em]">🎯 Savings Target</h3>
        <div><label className="text-xs text-vi-text-dim uppercase tracking-widest font-bold block mb-3">Daily Goal (₹)</label>
          <div className="input-group"><span className="input-group__prefix">₹</span><input type="number" inputMode="numeric" value={dg} onChange={(e) => setDg(e.target.value)} /></div></div>
        <div><label className="text-xs text-vi-text-dim uppercase tracking-widest font-bold block mb-3">Total Target (₹)</label>
          <div className="input-group"><span className="input-group__prefix">₹</span><input type="number" inputMode="numeric" value={tg} onChange={(e) => setTg(e.target.value)} /></div>
          <p className="text-[11px] text-vi-text-muted/70 mt-3">GTA VI Ultimate Edition = ₹7,499</p></div>
      </div>

      <div className="vi-card p-7 space-y-7">
        <h3 className="text-[10px] font-black vi-gradient-text uppercase tracking-[0.25em]">🔔 Reminders</h3>
        <div className="flex items-center justify-between">
          <div><p className="text-sm text-white font-bold">Enable Reminders</p><p className="text-[11px] text-vi-text-muted mt-1">Daily motivation</p></div>
          <button onClick={() => setROn(!rOn)} className={`w-14 h-8 rounded-full transition-all relative ${rOn ? "bg-vi-pink" : "bg-white/15"}`}>
            <div className={`w-6 h-6 bg-white rounded-full absolute top-1 transition-all shadow-md ${rOn ? "left-7" : "left-1"}`} /></button>
        </div>
        {rOn && (<div><label className="text-xs text-vi-text-dim uppercase tracking-widest font-bold block mb-3">Time</label>
          <input type="time" value={rTime} onChange={(e) => setRTime(e.target.value)} className="text-input text-lg" /></div>)}
      </div>

      <button onClick={save} disabled={saving} className="w-full vi-btn py-4 rounded-2xl text-base"><span>{saving ? "Saving..." : saved ? "✅ Saved!" : "💾 Save Settings"}</span></button>

      <div className="vi-card p-7">
        <h3 className="text-[10px] font-black text-vi-red uppercase tracking-[0.25em] mb-5">⚠️ Danger Zone</h3>
        <button onClick={() => { if (confirm("Delete ALL data permanently?")) { localStorage.removeItem("gta_grind_uid"); window.location.reload(); } }}
          className="w-full vi-btn-red py-3.5 rounded-2xl text-xs">🗑️ Reset All Data</button>
      </div>

      <QuoteCard />
      <div className="text-center py-8 space-y-2">
        <p className="vi-gradient-text font-black text-base tracking-wider">GTA VI GRIND v2.0</p>
        <p className="text-vi-text-muted text-xs">Ultimate Edition Savings Tracker</p></div>
    </div>
  );
}
