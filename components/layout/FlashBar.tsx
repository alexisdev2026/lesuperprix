"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { HiXMark, HiArrowRight } from "react-icons/hi2";

function useCountdown(targetHour = 23) {
  const [timeLeft, setTimeLeft] = useState("");

  const compute = useCallback(() => {
    const now = new Date();
    const end = new Date();
    end.setHours(targetHour, 59, 59, 0);
    if (end <= now) end.setDate(end.getDate() + 1);
    const diff = end.getTime() - now.getTime();
    const h = Math.floor(diff / 3_600_000);
    const m = Math.floor((diff % 3_600_000) / 60_000);
    const s = Math.floor((diff % 60_000) / 1_000);
    const pad = (n: number) => String(n).padStart(2, "0");
    setTimeLeft(`${pad(h)}:${pad(m)}:${pad(s)}`);
  }, [targetHour]);

  useEffect(() => {
    compute();
    const id = setInterval(compute, 1000);
    return () => clearInterval(id);
  }, [compute]);

  return timeLeft;
}

export default function FlashBar() {
  const [visible, setVisible] = useState(true);
  const countdown = useCountdown(23);

  if (!visible) return null;

  return (
    <div className="bg-gradient-to-r from-brand-orange via-orange-500 to-red-500 text-white relative overflow-hidden">
      {/* Shimmer */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.4) 50%, transparent 100%)",
          animation: "shimmer 2.5s infinite",
        }}
      />

      <div className="max-w-[1400px] mx-auto px-4 md:px-8 h-10 flex items-center justify-between gap-3">
        {/* Left pulse dot */}
        <span className="hidden sm:flex items-center gap-2 flex-shrink-0 text-xs font-bold uppercase tracking-wider text-white/80">
          <span className="w-2 h-2 rounded-full bg-white animate-ping" />
          En direct
        </span>

        {/* Center message */}
        <div className="flex-1 flex items-center justify-center gap-2 md:gap-4 text-xs sm:text-sm font-bold text-center flex-wrap">
          <span className="font-display font-extrabold text-sm sm:text-base">
            Ventes Flash — Jusqu&apos;à -50%
          </span>
          <span className="hidden sm:inline text-white/60">·</span>
          {countdown && (
            <span className="bg-white/20 rounded-lg px-2.5 py-0.5 font-display font-extrabold tabular-nums text-sm tracking-widest">
              {countdown}
            </span>
          )}
          <span className="hidden md:inline text-white/60">·</span>
          <Link
            href="/ventes-flash"
            className="hidden md:inline-flex items-center gap-1.5 bg-white text-brand-orange font-extrabold text-xs px-4 py-1.5 rounded-full hover:bg-orange-50 transition-colors shadow-sm"
          >
            Commander maintenant
            <HiArrowRight size={12} />
          </Link>
        </div>

        {/* Right — CTA mobile + close */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <Link
            href="/ventes-flash"
            className="md:hidden bg-white text-brand-orange font-extrabold text-xs px-3 py-1.5 rounded-full hover:bg-orange-50 transition-colors"
          >
            Voir
          </Link>
          <button
            onClick={() => setVisible(false)}
            aria-label="Fermer la bannière"
            className="w-6 h-6 rounded-full bg-white/15 hover:bg-white/30 flex items-center justify-center transition-colors"
          >
            <HiXMark size={14} />
          </button>
        </div>
      </div>

      <style>{`
        @keyframes shimmer {
          0%   { transform: translateX(-100%) }
          100% { transform: translateX(200%) }
        }
      `}</style>
    </div>
  );
}
