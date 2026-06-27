"use client";

import { useState, useEffect } from "react";
import { MOTIVATIONAL_QUOTES } from "@/lib/constants";

export default function QuoteCard() {
  const [quote, setQuote] = useState<{ quote: string; author: string } | null>(null);

  useEffect(() => {
    setQuote(MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)]);
  }, []);

  if (!quote) return null;

  return (
    <div className="vi-card p-6 relative overflow-hidden">
      {/* Big decorative quote mark */}
      <div className="absolute top-2 left-5 text-vi-pink/10 text-7xl font-serif leading-none select-none pointer-events-none">&ldquo;</div>

      <div className="relative z-10 pl-4 border-l-2 border-vi-pink/30">
        <p className="text-[15px] text-vi-text/90 italic leading-relaxed">
          {quote.quote}
        </p>
        <p className="text-sm text-vi-pink font-bold mt-3">
          — {quote.author}
        </p>
      </div>

      <div className="mt-5 pt-4 border-t border-vi-border/30">
        <p className="text-[10px] text-vi-text-muted text-center uppercase tracking-[0.2em] font-bold">
          💭 Daily Grind Motivation
        </p>
      </div>
    </div>
  );
}
