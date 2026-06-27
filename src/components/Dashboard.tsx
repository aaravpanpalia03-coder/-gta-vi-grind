"use client";

import { useState, useEffect, useCallback } from "react";
import BalanceCard from "./BalanceCard";
import CountdownCard from "./CountdownCard";
import TransactionForm from "./TransactionForm";
import TransactionHistory from "./TransactionHistory";
import SavingsCalculator from "./SavingsCalculator";
import CalendarView from "./CalendarView";
import ProfileManager from "./ProfileManager";
import SettingsPanel from "./SettingsPanel";
import MotivationBanner from "./MotivationBanner";
import QuoteCard from "./QuoteCard";
import BottomNav from "./BottomNav";
import { fmtINR } from "@/lib/constants";
import { api } from "@/lib/api";

export interface DashboardData {
  user: { id: string; name: string };
  activeProfile: { id: number; userId: string; name: string; isActive: boolean; createdAt: Date };
  profiles: Array<{ id: number; userId: string; name: string; isActive: boolean; createdAt: Date }>;
  balance: number;
  recentTransactions: Array<{ id: number; profileId: number; userId: string; amount: number; type: string; note: string | null; createdAt: string }>;
  preferences: { id: number; userId: string; dailySavingsTarget: number; totalTarget: number; reminderEnabled: boolean; reminderTime: string };
  countdown: { releaseDate: string; daysRemaining: number };
  projections: { projectedTotal: number; amountNeeded: number; dailyNeeded: number; weeklyNeeded: number; monthlyNeeded: number; willReachTarget: boolean; surplus: number };
}

export type Tab = "home" | "calculator" | "calendar" | "history" | "settings";

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>("home");
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      // Ensure we're in the browser before calling apiFetch
      if (typeof window === "undefined") return;
      const res = await api("/api/dashboard");
      if (!res.ok) throw new Error("Failed");
      const json = await res.json();
      setData(json);
      setError(null);
    } catch (e) {
      console.error("Dashboard fetch failed:", e);
      setError("Failed to load data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  if (loading) {
    return (
      <>
        <div className="app-bg"><div className="app-bg__image" /><div className="app-bg__overlay" /></div>
        <div className="app-shell flex flex-col items-center justify-center gap-8">
          <div className="relative w-20 h-20">
            <div className="absolute inset-0 border-[3px] border-vi-pink/20 rounded-full" />
            <div className="absolute inset-0 border-[3px] border-transparent border-t-vi-pink rounded-full spin" />
          </div>
          <p className="vi-gradient-text font-black text-xl tracking-wider uppercase">Loading...</p>
        </div>
      </>
    );
  }

  if (error || !data) {
    return (
      <>
        <div className="app-bg"><div className="app-bg__image" /><div className="app-bg__overlay" /></div>
        <div className="app-shell flex flex-col items-center justify-center gap-6 px-8">
          <p className="text-5xl">💀</p>
          <p className="text-vi-red font-black text-xl">WASTED</p>
          <button onClick={fetchData} className="vi-btn px-10 py-4 rounded-2xl"><span>Retry</span></button>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="app-bg"><div className="app-bg__image" /><div className="app-bg__overlay" /></div>
      <div className="app-shell pb-36">
        <header className="sticky top-0 z-30 bg-[#060610cc] backdrop-blur-2xl border-b border-white/5">
          <div className="px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img src="/images/gta-vi-logo.png" alt="GTA VI" className="w-9 h-9 object-contain" />
              <div>
                <h1 className="text-lg font-black vi-gradient-text tracking-wide leading-none">GTA VI GRIND</h1>
                <p className="text-[8px] text-vi-text-muted uppercase tracking-[0.3em] mt-0.5">Ultimate Edition Tracker</p>
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-vi-pink to-vi-coral flex items-center justify-center text-white text-sm font-black shadow-lg shadow-vi-pink/30">
              {(data.user.name || "P")[0]}
            </div>
          </div>
        </header>

        <main className="px-5 pt-8">
          {activeTab === "home" && <HomeTab data={data} onRefresh={fetchData} />}
          {activeTab === "calculator" && <SavingsCalculator data={data} onRefresh={fetchData} />}
          {activeTab === "calendar" && <CalendarView data={data} />}
          {activeTab === "history" && <TransactionHistory data={data} />}
          {activeTab === "settings" && <SettingsPanel data={data} onRefresh={fetchData} />}
        </main>

        <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
      </div>
    </>
  );
}

function HomeTab({ data, onRefresh }: { data: DashboardData; onRefresh: () => Promise<void> }) {
  return (
    <div className="space-y-8">
      <div className="fade-up"><MotivationBanner /></div>
      <div className="fade-up fade-up-d1"><BalanceCard data={data} /></div>
      <div className="fade-up fade-up-d2"><CountdownCard /></div>
      <div className="fade-up fade-up-d3"><TransactionForm data={data} onSuccess={onRefresh} /></div>

      <div className="vi-card p-7 fade-up fade-up-d4">
        <h3 className="text-xs font-black vi-gradient-text uppercase tracking-[0.25em] mb-6">📊 Mission Projections</h3>
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: "Still Need", value: fmtINR(data.projections.amountNeeded), cls: "text-white" },
            { label: "Save / Day", value: fmtINR(data.projections.dailyNeeded), cls: "text-vi-teal" },
            { label: "Projected Total", value: fmtINR(data.projections.projectedTotal), cls: "text-white" },
            { label: "Status", value: data.projections.willReachTarget ? "✅ ON TRACK" : "⚠️ BEHIND",
              cls: data.projections.willReachTarget ? "text-vi-green" : "text-vi-coral", small: true },
          ].map((item) => (
            <div key={item.label} className="bg-white/[0.03] rounded-2xl p-5 border border-white/[0.04]">
              <p className="text-[10px] text-vi-text-muted uppercase tracking-widest mb-2">{item.label}</p>
              <p className={`${item.small ? "text-sm" : "text-xl"} font-black ${item.cls}`}>{item.value}</p>
            </div>
          ))}
        </div>
      </div>

      {data.recentTransactions.length > 0 && (
        <div className="vi-card p-7">
          <h3 className="text-xs font-black vi-gradient-text uppercase tracking-[0.25em] mb-5">📋 Recent Activity</h3>
          {data.recentTransactions.slice(0, 5).map((tx) => (
            <div key={tx.id} className="flex items-center justify-between py-4 border-b border-white/5 last:border-0">
              <div className="flex items-center gap-4">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-base font-bold ${
                  tx.type === "deposit" ? "bg-vi-teal/12 text-vi-teal" : "bg-vi-coral/12 text-vi-coral"
                }`}>{tx.type === "deposit" ? "↗" : "↙"}</div>
                <div>
                  <p className="text-sm font-bold text-white capitalize">{tx.type}</p>
                  <p className="text-[10px] text-vi-text-muted mt-1">
                    {new Date(tx.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
              </div>
              <span className={`font-black text-base ${tx.amount >= 0 ? "text-vi-teal" : "text-vi-coral"}`}>
                {tx.amount >= 0 ? "+" : ""}{fmtINR(Math.abs(tx.amount))}
              </span>
            </div>
          ))}
        </div>
      )}

      <ProfileManager data={data} onRefresh={onRefresh} />
      <QuoteCard />
    </div>
  );
}
