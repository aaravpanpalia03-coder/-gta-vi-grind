"use client";

import { useState } from "react";
import type { DashboardData } from "./Dashboard";
import { fmtINR } from "@/lib/constants";
import { api } from "@/lib/api";

export default function TransactionForm({ data, onSuccess }: { data: DashboardData; onSuccess: () => Promise<void> }) {
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleTransaction(type: "deposit" | "withdrawal") {
    const num = parseFloat(amount);
    if (isNaN(num) || num <= 0) { setError("Please enter a valid amount"); return; }
    setLoading(true); setError(null); setSuccess(null);
    try {
      const res = await api("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: num, type, note: note || undefined }),
      });
      const json = await res.json();
      if (!res.ok) { setError(json.error || "Failed"); return; }
      setSuccess(type === "deposit" ? `+${fmtINR(num)} added! 💰` : `${fmtINR(num)} withdrawn 💸`);
      setAmount(""); setNote("");
      await onSuccess();
      setTimeout(() => setSuccess(null), 3000);
    } catch { setError("Network error"); } finally { setLoading(false); }
  }

  return (
    <div className="vi-card p-7">
      <h3 className="text-xs font-black vi-gradient-text uppercase tracking-[0.25em] mb-6">💸 Add / Withdraw</h3>

      <div className="flex flex-wrap gap-2.5 mb-6">
        {[50, 100, 200, 500, 1000, 2000].map((qa) => (
          <button key={qa} onClick={() => setAmount(String(qa))}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition-all ${
              amount === String(qa) ? "bg-vi-pink/15 border-vi-pink text-vi-pink" : "bg-white/[0.03] border-white/5 text-vi-text-dim hover:border-vi-pink/30 hover:text-white"
            }`}>₹{qa.toLocaleString("en-IN")}</button>
        ))}
      </div>

      <div className="input-group mb-5">
        <span className="input-group__prefix">₹</span>
        <input type="number" inputMode="numeric" placeholder="Enter amount" value={amount}
          onChange={(e) => { setAmount(e.target.value); setError(null); }} />
      </div>

      <input type="text" placeholder="Note (optional)" value={note} onChange={(e) => setNote(e.target.value)} className="text-input mb-6" />

      <div className="grid grid-cols-2 gap-4">
        <button onClick={() => handleTransaction("deposit")} disabled={loading || !amount}
          className="vi-btn py-4 rounded-2xl text-sm"><span>{loading ? "..." : "＋ Deposit"}</span></button>
        <button onClick={() => handleTransaction("withdrawal")} disabled={loading || !amount}
          className="vi-btn-red py-4 rounded-2xl text-sm font-black uppercase">{loading ? "..." : "－ Withdraw"}</button>
      </div>

      {error && <div className="mt-5 p-4 rounded-2xl bg-vi-red/10 border border-vi-red/20"><p className="text-vi-red text-sm text-center font-bold">⚠️ {error}</p></div>}
      {success && <div className="mt-5 p-4 rounded-2xl bg-vi-teal/10 border border-vi-teal/20"><p className="text-vi-teal text-sm text-center font-bold">{success}</p></div>}
    </div>
  );
}
