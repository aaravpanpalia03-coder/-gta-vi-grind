"use client";

import type { DashboardData } from "./Dashboard";
import { fmtINR } from "@/lib/constants";

export default function BalanceCard({ data }: { data: DashboardData }) {
  const progress = data.preferences.totalTarget > 0
    ? Math.min(100, (data.balance / data.preferences.totalTarget) * 100)
    : 0;

  return (
    <div className="vi-card-glow p-8 relative overflow-hidden">
      <div className="absolute -top-16 -right-16 w-52 h-52 bg-gradient-to-br from-vi-pink/12 to-transparent rounded-full blur-3xl" />
      <div className="absolute -bottom-14 -left-14 w-40 h-40 bg-gradient-to-tr from-vi-teal/10 to-transparent rounded-full blur-3xl" />

      <div className="relative z-10">
        <p className="text-[10px] text-vi-text-muted uppercase tracking-[0.3em] font-bold mb-4">
          Total Saved
        </p>

        <div className="flex items-baseline gap-2 mb-3">
          <span className="text-2xl text-vi-pink font-black">₹</span>
          <span className="text-6xl font-black text-white tracking-tight leading-none">
            {Math.round(data.balance).toLocaleString("en-IN")}
          </span>
        </div>

        <p className="text-sm text-vi-text-dim mb-8">
          of <span className="text-white font-semibold">{fmtINR(data.preferences.totalTarget)}</span> goal
          <span className="text-vi-text-muted"> • {data.activeProfile.name}</span>
        </p>

        {/* Progress */}
        <div className="w-full h-4 bg-black/40 rounded-full overflow-hidden border border-white/5">
          <div className="h-full rounded-full progress-fill" style={{ width: `${progress}%`, background: "linear-gradient(90deg, #FF1E90, #FF6B35, #00E5B8)" }} />
        </div>
        <div className="flex justify-between mt-3">
          <span className="text-[10px] text-vi-text-muted">₹0</span>
          <span className="text-xs font-black text-vi-pink">{progress.toFixed(1)}%</span>
          <span className="text-[10px] text-vi-text-muted">{fmtINR(data.preferences.totalTarget)}</span>
        </div>
      </div>
    </div>
  );
}
