"use client";

import { useState, useEffect } from "react";
import { MOTIVATIONAL_MESSAGES } from "@/lib/constants";

export default function MotivationBanner() {
  const [message, setMessage] = useState("");

  useEffect(() => {
    setMessage(MOTIVATIONAL_MESSAGES[Math.floor(Math.random() * MOTIVATIONAL_MESSAGES.length)]);
  }, []);

  if (!message) return null;

  return (
    <div className="vi-card-highlight px-6 py-4 vi-shimmer relative overflow-hidden">
      <p className="text-[14px] text-center font-bold text-vi-pink relative z-10 leading-relaxed">
        {message}
      </p>
    </div>
  );
}
