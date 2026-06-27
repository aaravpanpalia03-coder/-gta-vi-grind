"use client";

import { useState, useEffect } from "react";
import { GTA_RELEASE_DATE } from "@/lib/constants";

export default function CountdownCard() {
  const [t, setT] = useState({ d: 0, h: 0, m: 0, s: 0 });

  useEffect(() => {
    function tick() {
      const now = new Date();
      // Calculate days as: number of calendar days between today and release
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const releaseStart = new Date(GTA_RELEASE_DATE.getFullYear(), GTA_RELEASE_DATE.getMonth(), GTA_RELEASE_DATE.getDate());
      const daysDiff = Math.round((releaseStart.getTime() - todayStart.getTime()) / 864e5);

      if (daysDiff <= 0) {
        setT({ d: 0, h: 0, m: 0, s: 0 });
        return;
      }

      // Hours/min/sec countdown within the current day
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      const tillMidnight = midnight.getTime() - now.getTime();

      setT({
        d: daysDiff,
        h: Math.floor((tillMidnight / 36e5) % 24),
        m: Math.floor((tillMidnight / 6e4) % 60),
        s: Math.floor((tillMidnight / 1e3) % 60),
      });
    }
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="vi-card-glow p-7">
      <h3 className="text-[10px] font-black text-vi-pink uppercase tracking-[0.3em] text-center mb-6">
        🎮 GTA VI Countdown
      </h3>
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "DAYS", val: t.d, big: true },
          { label: "HRS", val: t.h },
          { label: "MIN", val: t.m },
          { label: "SEC", val: t.s },
        ].map((u) => (
          <div key={u.label} className="text-center">
            <div className={`bg-black/30 border rounded-2xl py-5 ${u.big ? "border-vi-pink/30 shadow-[0_0_25px_rgba(255,30,144,0.12)]" : "border-white/5"}`}>
              <p className={`text-3xl font-black tabular-nums leading-none ${u.big ? "vi-gradient-text" : "text-white"}`}>
                {String(u.val).padStart(2, "0")}
              </p>
            </div>
            <p className="text-[8px] text-vi-text-muted mt-3 font-black tracking-[0.25em]">{u.label}</p>
          </div>
        ))}
      </div>
      <p className="text-center text-[11px] text-vi-text-dim mt-6">
        November 18, 2026 • Welcome to Leonida 🌴
      </p>
    </div>
  );
}
