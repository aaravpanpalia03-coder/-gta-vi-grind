"use client";

import type { Tab } from "./Dashboard";

const tabs: { id: Tab; icon: string; label: string }[] = [
  { id: "home", icon: "🏠", label: "Home" },
  { id: "calculator", icon: "🧮", label: "Calc" },
  { id: "calendar", icon: "📅", label: "Calendar" },
  { id: "history", icon: "📋", label: "History" },
  { id: "settings", icon: "⚙️", label: "Settings" },
];

export default function BottomNav({ activeTab, onTabChange }: { activeTab: Tab; onTabChange: (tab: Tab) => void }) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#060610ee] backdrop-blur-2xl border-t border-white/5">
      <div className="max-w-[480px] mx-auto flex items-center justify-around py-3 px-2">
        {tabs.map((tab) => (
          <button key={tab.id} onClick={() => onTabChange(tab.id)}
            className={`flex flex-col items-center py-2 px-3 rounded-2xl transition-all min-w-[56px] ${
              activeTab === tab.id ? "text-vi-pink" : "text-vi-text-muted hover:text-vi-text-dim"
            }`}>
            <span className="text-[20px] mb-1">{tab.icon}</span>
            <span className={`text-[9px] font-black uppercase tracking-wider ${activeTab === tab.id ? "text-vi-pink" : ""}`}>{tab.label}</span>
            {activeTab === tab.id && <div className="w-1.5 h-1.5 bg-vi-pink rounded-full mt-1 shadow-[0_0_8px_#FF1E90]" />}
          </button>
        ))}
      </div>
    </nav>
  );
}
