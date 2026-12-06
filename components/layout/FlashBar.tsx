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

      <div className="max-w-[1400px] mx-auto px-3 md:px-8 h-9 sm:h-10 flex items-center justify-between gap-2">

        {/* Left — pulse + label (desktop) / label court (mobile) */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0 min-w-0">
          <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping flex-shrink-0" />
          {/* Mobile : texte court */}
          <span className="sm:hidden font-display font-extrabold text-xs truncate">
            ⚡ Flash -50%
          </span>
          {/* Desktop : texte complet */}
          <span className="hidden sm:inline font-display font-extrabold text-sm md:text-base whitespace-nowrap">
            Ventes Flash — Jusqu&apos;à -50%
          </span>
        </div>

        {/* Center — countdown */}
        {countdown && (
          <span className="bg-white/20 rounded-lg px-2 sm:px-2.5 py-0.5 font-display font-extrabold tabular-nums text-xs sm:text-sm tracking-widest flex-shrink-0">
            {countdown}
          </span>
        )}

        {/* Right — CTA + close */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
          <Link
            href="/ventes-flash"
            className="bg-white text-brand-orange font-extrabold text-[11px] sm:text-xs px-2.5 sm:px-4 py-1 sm:py-1.5 rounded-full hover:bg-orange-50 transition-colors shadow-sm whitespace-nowrap inline-flex items-center gap-1"
          >
            <span className="hidden sm:inline">Commander maintenant</span>
            <span className="sm:hidden">Voir</span>
            <HiArrowRight size={11} />
          </Link>
          <button
            onClick={() => setVisible(false)}
            aria-label="Fermer la bannière"
            className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-white/15 hover:bg-white/30 flex items-center justify-center transition-colors flex-shrink-0"
          >
            <HiXMark size={12} />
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
