"use client";

import { useState, useMemo } from "react";
import type { DashboardData } from "./Dashboard";
import { fmtINR, getDaysRemaining } from "@/lib/constants";
import { api } from "@/lib/api";
import QuoteCard from "./QuoteCard";

export default function SavingsCalculator({ data, onRefresh }: { data: DashboardData; onRefresh: () => Promise<void> }) {
  const [dailyAmount, setDailyAmount] = useState(String(data.preferences.dailySavingsTarget || 100));
  const [targetAmount, setTargetAmount] = useState(String(data.preferences.totalTarget || 7499));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const p = useMemo(() => {
    const daily = parseFloat(dailyAmount) || 0;
    const target = parseFloat(targetAmount) || 7499;
    const days = getDaysRemaining();
    const fromSavings = daily * days;
    const total = data.balance + fromSavings;
    const needed = Math.max(0, target - data.balance);
    const perDay = days > 0 ? needed / days : 0;
    const shortfall = Math.max(0, target - total);
    const extra = days > 0 ? Math.max(0, (target - data.balance - fromSavings) / days) : 0;
    return { daily, target, days, fromSavings: Math.round(fromSavings), total: Math.round(total), needed: Math.round(needed), perDay: Math.round(perDay),
      perWeek: Math.round(perDay * 7), perMonth: Math.round(perDay * 30), onTrack: total >= target, surplus: Math.round(total - target),
      shortfall: Math.round(shortfall), extra: Math.round(extra) };
  }, [dailyAmount, targetAmount, data.balance]);

  async function save() {
    setSaving(true); setSaved(false);
    try {
      await api("/api/preferences", { method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dailySavingsTarget: parseFloat(dailyAmount) || 100, totalTarget: parseFloat(targetAmount) || 7499 }) });
      await onRefresh(); setSaved(true); setTimeout(() => setSaved(false), 2500);
    } catch { /* */ } finally { setSaving(false); }
  }

  const tips = p.extra <= 0 ? ["You're on track! Keep it up! 🎉"]
    : p.extra <= 30 ? ["Skip one chai/coffee per day ☕", "Walk instead of auto 🚶"]
    : p.extra <= 80 ? ["Carry tiffin from home 🍱", "Cancel unused subscriptions 📱", "Free WiFi over data 📶"]
    : p.extra <= 150 ? ["Cook at home more 🍳", "Cheaper mobile plan 📶", "Sell unused stuff 🏷️", "Public transport 🚌"]
    : ["Side hustle — freelance, tutor 💼", "Sell old electronics 📚", "Cut weekend outings 🎬", "Family chip-in 👨‍👩‍👦", "Extra shifts 💪"];

  return (
    <div className="space-y-8">
      <div><h2 className="text-2xl font-black text-white"><span className="vi-gradient-text">Savings</span> Calculator</h2>
        <p className="text-sm text-vi-text-muted mt-2">How much you&apos;ll have by <span className="text-vi-pink font-bold">Nov 18, 2026</span></p></div>

      <div className="vi-card p-7 space-y-7">
        <div>
          <label className="text-xs text-vi-text-dim uppercase tracking-widest font-bold block mb-3">How much can you save per day?</label>
          <div className="input-group"><span className="input-group__prefix">₹</span>
            <input type="number" inputMode="numeric" value={dailyAmount} onChange={(e) => setDailyAmount(e.target.value)} placeholder="e.g., 500" /></div>
          <div className="flex flex-wrap gap-2.5 mt-4">
            {[50, 100, 200, 300, 500, 1000].map((a) => (
              <button key={a} onClick={() => setDailyAmount(String(a))} className={`px-4 py-2.5 rounded-xl text-xs font-bold border ${dailyAmount === String(a) ? "bg-vi-pink/15 border-vi-pink text-vi-pink" : "bg-white/[0.03] border-white/5 text-vi-text-dim hover:border-vi-pink/30"}`}>₹{a}</button>
            ))}</div></div>
        <div className="h-px bg-white/5" />
        <div>
          <label className="text-xs text-vi-text-dim uppercase tracking-widest font-bold block mb-3">Your Target Amount</label>
          <div className="input-group"><span className="input-group__prefix">₹</span>
            <input type="number" inputMode="numeric" value={targetAmount} onChange={(e) => setTargetAmount(e.target.value)} /></div>
          <div className="flex flex-wrap gap-2.5 mt-4">
            {[4999, 5999, 7499, 8999].map((a) => (
              <button key={a} onClick={() => setTargetAmount(String(a))} className={`px-4 py-2.5 rounded-xl text-xs font-bold border ${targetAmount === String(a) ? "bg-vi-pink/15 border-vi-pink text-vi-pink" : "bg-white/[0.03] border-white/5 text-vi-text-dim hover:border-vi-pink/30"}`}>{fmtINR(a)}</button>
            ))}</div></div>
        <button onClick={save} disabled={saving} className="w-full vi-btn py-4 rounded-2xl text-sm"><span>{saving ? "Saving..." : saved ? "✅ Saved!" : "💾 Save My Target"}</span></button>
      </div>

      <div className="vi-card p-7">
        <h3 className="text-xs font-black vi-gradient-text uppercase tracking-[0.25em] mb-6">📊 Projections</h3>
        {[{ l: "Current Balance", v: fmtINR(data.balance), c: "text-white" },
          { l: "Days Until Launch", v: `${p.days} days`, c: "text-vi-pink font-bold" },
          { l: `${fmtINR(p.daily)}/day × ${p.days} days`, v: fmtINR(p.fromSavings), c: "text-vi-text-dim" },
          { l: "Projected Total", v: fmtINR(p.total), c: "text-white font-black text-lg" },
          { l: "Target", v: fmtINR(p.target), c: "text-vi-text-muted" },
        ].map((r, i) => (
          <div key={i} className="flex justify-between items-center py-4 border-b border-white/5 last:border-0">
            <span className="text-sm text-vi-text-muted">{r.l}</span><span className={`font-bold text-sm ${r.c}`}>{r.v}</span></div>
        ))}
        <div className={`mt-7 p-7 rounded-2xl border ${p.onTrack ? "bg-vi-teal/8 border-vi-teal/20" : "bg-vi-coral/8 border-vi-coral/20"}`}>
          {p.onTrack ? (<div className="text-center space-y-2"><p className="text-2xl font-black text-vi-teal">✅ MISSION POSSIBLE!</p>
            <p className="text-sm text-vi-teal/80">You&apos;ll have <span className="font-bold">{fmtINR(p.surplus)}</span> extra!</p></div>
          ) : (<div className="text-center space-y-2"><p className="text-2xl font-black text-vi-coral">⚠️ SHORTFALL</p>
            <p className="text-sm text-vi-coral/80">Short by <span className="font-bold">{fmtINR(p.shortfall)}</span></p>
            <p className="text-xs text-vi-text-dim mt-1">Save <span className="font-bold text-vi-pink">{fmtINR(p.perDay)}</span>/day to make it</p></div>)}</div>
      </div>

      <div className="vi-card p-7">
        <h3 className="text-xs font-black vi-gradient-text uppercase tracking-[0.25em] mb-6">📅 Savings Breakdown</h3>
        <div className="grid grid-cols-3 gap-4">
          {[{ l: "Per Day", v: p.perDay, hi: true }, { l: "Per Week", v: p.perWeek, hi: false }, { l: "Per Month", v: p.perMonth, hi: false }].map((x) => (
            <div key={x.l} className="bg-white/[0.03] rounded-2xl p-5 text-center border border-white/[0.04]">
              <p className="text-[9px] text-vi-text-muted uppercase tracking-widest mb-3">{x.l}</p>
              <p className={`text-lg font-black ${x.hi ? "text-vi-pink" : "text-white"}`}>{fmtINR(x.v)}</p></div>))}</div>
      </div>

      {!p.onTrack && (<div className="vi-card p-7">
        <h3 className="text-xs font-black text-vi-gold uppercase tracking-widest mb-6">💡 Save {fmtINR(p.extra)} More/Day</h3>
        {tips.map((tip, i) => (<div key={i} className="flex items-start gap-3 py-4 border-b border-white/5 last:border-0">
          <span className="text-vi-pink text-sm mt-0.5">▸</span><p className="text-sm text-vi-text/90 leading-relaxed">{tip}</p></div>))}
      </div>)}
      <QuoteCard />
    </div>
  );
}
