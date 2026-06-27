"use client";

import { useState, useMemo } from "react";
import type { DashboardData } from "./Dashboard";
import { fmtINR, GTA_RELEASE_DATE } from "@/lib/constants";
import QuoteCard from "./QuoteCard";

export default function CalendarView({ data }: { data: DashboardData }) {
  const today = new Date();
  const [cm, setCm] = useState(today.getMonth());
  const [cy, setCy] = useState(today.getFullYear());
  const rd = GTA_RELEASE_DATE.getDate(), rm = GTA_RELEASE_DATE.getMonth(), ry = GTA_RELEASE_DATE.getFullYear();

  const days = useMemo(() => {
    const f = new Date(cy, cm, 1), l = new Date(cy, cm + 1, 0);
    const arr: Array<{ date: Date | null; isToday: boolean; isRelease: boolean; isPast: boolean }> = [];
    for (let i = 0; i < f.getDay(); i++) arr.push({ date: null, isToday: false, isRelease: false, isPast: false });
    for (let d = 1; d <= l.getDate(); d++) {
      const dt = new Date(cy, cm, d);
      arr.push({ date: dt, isToday: dt.toDateString() === today.toDateString(),
        isRelease: dt.getDate() === rd && dt.getMonth() === rm && dt.getFullYear() === ry,
        isPast: dt < today && dt.toDateString() !== today.toDateString() });
    }
    return arr;
  }, [cm, cy, today, rd, rm, ry]);

  const months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const prev = () => { if (cm === 0) { setCm(11); setCy(cy - 1); } else setCm(cm - 1); };
  const next = () => { if (cm === 11) { setCm(0); setCy(cy + 1); } else setCm(cm + 1); };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-black text-white"><span className="vi-gradient-text">Launch</span> Calendar</h2>
        <p className="text-sm text-vi-text-muted mt-2">Countdown to <span className="text-vi-pink font-bold">November 18, 2026</span></p>
      </div>

      {/* Big countdown */}
      <div className="vi-card-glow p-10 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-vi-pink/5 via-transparent to-vi-coral/5" />
        <div className="relative z-10">
          <p className="text-[10px] text-vi-text-muted uppercase tracking-[0.3em] font-black mb-4">Days Until GTA VI</p>
          <p className="text-8xl font-black vi-gradient-text leading-none vi-pulse">{data.countdown.daysRemaining}</p>
          <p className="text-sm text-vi-text-dim mt-5">November 18, 2026</p>
          <div className="flex justify-center gap-2 mt-3">{["🌴","🏖️","🌊","🎮","🌴"].map((e, i) => <span key={i} className="text-base">{e}</span>)}</div>
        </div>
      </div>

      {/* Calendar */}
      <div className="vi-card p-7">
        <div className="flex items-center justify-between mb-6">
          <button onClick={prev} className="vi-btn-outline px-4 py-2 rounded-xl text-sm">◀</button>
          <h3 className="text-base font-black text-white">{months[cm]} {cy}</h3>
          <button onClick={next} className="vi-btn-outline px-4 py-2 rounded-xl text-sm">▶</button>
        </div>
        <div className="grid grid-cols-7 gap-2 mb-3">
          {["S","M","T","W","T","F","S"].map((d,i) => <div key={i} className="text-[10px] text-vi-text-muted text-center font-black py-1">{d}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-2">
          {days.map((d, i) => {
            if (!d.date) return <div key={`p${i}`} className="aspect-square" />;
            return (
              <div key={i} className={`aspect-square flex items-center justify-center rounded-xl text-xs font-bold relative ${
                d.isRelease ? "bg-gradient-to-br from-vi-pink to-vi-coral text-white ring-2 ring-vi-pink ring-offset-2 ring-offset-vi-dark shadow-lg shadow-vi-pink/30"
                : d.isToday ? "bg-vi-pink/15 text-vi-pink border border-vi-pink/40"
                : d.isPast ? "text-vi-text-muted/25" : "text-vi-text-dim hover:bg-white/5"
              }`}>
                {d.date.getDate()}
                {d.isRelease && <span className="absolute -top-1 -right-1 text-[9px]">🎮</span>}
              </div>
            );
          })}
        </div>
        <div className="flex items-center gap-6 mt-5 justify-center">
          <div className="flex items-center gap-2"><div className="w-3.5 h-3.5 rounded bg-vi-pink/15 border border-vi-pink/40" /><span className="text-[11px] text-vi-text-muted">Today</span></div>
          <div className="flex items-center gap-2"><div className="w-3.5 h-3.5 rounded bg-gradient-to-r from-vi-pink to-vi-coral" /><span className="text-[11px] text-vi-text-muted">Launch 🎮</span></div>
        </div>
      </div>

      {/* Milestones */}
      <div className="vi-card p-7">
        <h3 className="text-xs font-black vi-gradient-text uppercase tracking-[0.25em] mb-6">🏁 Milestones</h3>
        <div className="space-y-4">
          {[{ p: 25, l: "Getting Started", e: "🌱" }, { p: 50, l: "Halfway!", e: "🔥" }, { p: 75, l: "Almost There!", e: "⚡" }, { p: 100, l: "TARGET HIT!", e: "🎯" }].map((m) => {
            const n = Math.round((data.preferences.totalTarget * m.p) / 100);
            const r = data.balance >= n;
            return (
              <div key={m.p} className={`flex items-center gap-4 p-5 rounded-2xl ${r ? "bg-vi-teal/6 border border-vi-teal/15" : "bg-white/[0.02] border border-white/5"}`}>
                <span className="text-xl">{r ? "✅" : m.e}</span>
                <div>
                  <p className={`text-sm font-bold ${r ? "text-vi-teal" : "text-vi-text-dim"}`}>{m.p}% — {m.l}</p>
                  <p className="text-[11px] text-vi-text-muted/60 mt-1">{fmtINR(n)}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <QuoteCard />
    </div>
  );
}
