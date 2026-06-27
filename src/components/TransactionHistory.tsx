"use client";

import { useState, useEffect, useCallback } from "react";
import type { DashboardData } from "./Dashboard";
import { fmtINR } from "@/lib/constants";
import { api } from "@/lib/api";
import QuoteCard from "./QuoteCard";

interface Tx { id: number; profileId: number; userId: string; amount: number; type: string; note: string | null; createdAt: string; }

export default function TransactionHistory({ data }: { data: DashboardData }) {
  const [txs, setTxs] = useState<Tx[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "deposit" | "withdrawal">("all");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await api(`/api/transactions?profileId=${data.activeProfile.id}`);
      const j = await r.json();
      setTxs(j.transactions || []);
    } catch { /* */ } finally { setLoading(false); }
  }, [data.activeProfile.id]);

  useEffect(() => { load(); }, [load]);

  const list = filter === "all" ? txs : txs.filter((t) => t.type === filter);
  const totalIn = txs.filter((t) => t.type === "deposit").reduce((s, t) => s + t.amount, 0);
  const totalOut = txs.filter((t) => t.type === "withdrawal").reduce((s, t) => s + Math.abs(t.amount), 0);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-black text-white"><span className="vi-gradient-text">Transaction</span> History</h2>
        <p className="text-sm text-vi-text-muted mt-2">All your deposits and withdrawals</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="vi-card p-5 text-center"><p className="text-[9px] text-vi-text-muted uppercase tracking-widest mb-2">Total In</p><p className="text-sm font-black text-vi-teal">{fmtINR(totalIn)}</p></div>
        <div className="vi-card p-5 text-center"><p className="text-[9px] text-vi-text-muted uppercase tracking-widest mb-2">Total Out</p><p className="text-sm font-black text-vi-coral">{fmtINR(totalOut)}</p></div>
        <div className="vi-card p-5 text-center"><p className="text-[9px] text-vi-text-muted uppercase tracking-widest mb-2">Count</p><p className="text-sm font-black text-white">{txs.length}</p></div>
      </div>

      <div className="flex gap-3">
        {(["all", "deposit", "withdrawal"] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={`flex-1 py-3.5 rounded-2xl text-xs font-black uppercase tracking-wider border ${filter === f ? "bg-vi-pink/15 border-vi-pink text-vi-pink" : "bg-white/[0.03] border-white/5 text-vi-text-dim"}`}>
            {f === "all" ? "All" : f === "deposit" ? "In" : "Out"}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-20 text-center"><div className="w-10 h-10 border-3 border-vi-pink border-t-transparent rounded-full spin mx-auto" /></div>
      ) : list.length === 0 ? (
        <div className="vi-card p-14 text-center"><p className="text-4xl mb-4">🏦</p><p className="text-vi-text-dim font-bold text-lg">No transactions yet</p></div>
      ) : (
        <div className="space-y-3">
          {list.map((tx) => (
            <div key={tx.id} className="vi-card p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-lg font-bold ${tx.type === "deposit" ? "bg-vi-teal/12 text-vi-teal border border-vi-teal/15" : "bg-vi-coral/12 text-vi-coral border border-vi-coral/15"}`}>
                  {tx.type === "deposit" ? "↗" : "↙"}</div>
                <div>
                  <p className="text-sm font-bold text-white capitalize">{tx.type}</p>
                  {tx.note && <p className="text-[11px] text-vi-text-muted truncate max-w-[130px] mt-1">{tx.note}</p>}
                  <p className="text-[10px] text-vi-text-muted/60 mt-1">{new Date(tx.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</p>
                </div>
              </div>
              <span className={`text-lg font-black ${tx.amount >= 0 ? "text-vi-teal" : "text-vi-coral"}`}>{tx.amount >= 0 ? "+" : ""}{fmtINR(Math.abs(tx.amount))}</span>
            </div>
          ))}
        </div>
      )}
      <QuoteCard />
    </div>
  );
}
