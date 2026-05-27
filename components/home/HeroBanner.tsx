"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Banner } from "@/types";
import { cn } from "@/lib/utils";

interface HeroBannerProps {
  banners: Banner[];
}

export default function HeroBanner({ banners }: HeroBannerProps) {
  const [current, setCurrent] = useState(0);

  const next = useCallback(() => {
    setCurrent((c) => (c + 1) % banners.length);
  }, [banners.length]);

  const prev = () => {
    setCurrent((c) => (c - 1 + banners.length) % banners.length);
  };

  useEffect(() => {
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, [next]);

  if (!banners.length) return null;

  return (
    <div className="relative overflow-hidden rounded-xl">
      <div
        className="flex transition-transform duration-500 ease-in-out"
        style={{ transform: `translateX(-${current * 100}%)` }}
      >
        {banners.map((banner) => (
          <div
            key={banner.id}
            className={cn(
              "min-w-full h-[200px] md:h-[400px] bg-gradient-to-r flex items-center px-8 md:px-16 flex-shrink-0",
              banner.bg
            )}
          >
            <div className="max-w-lg">
              {banner.emoji && (
                <span className="text-4xl md:text-6xl block mb-3" aria-hidden="true">
                  {banner.emoji}
                </span>
              )}
              <h2 className="font-display text-2xl md:text-4xl font-extrabold text-white mb-2 leading-tight">
                {banner.title}
              </h2>
              {banner.subtitle && (
                <p className="text-sm md:text-base text-white/80 font-sans mb-4">
                  {banner.subtitle}
                </p>
              )}
              {banner.ctaLabel && (
                <Link
                  href={banner.link}
                  className="inline-block bg-white text-brand-orange font-bold px-5 py-2.5 rounded-full text-sm hover:bg-orange-50 transition-colors"
                >
                  {banner.ctaLabel}
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Navigation arrows */}
      {banners.length > 1 && (
        <>
          <button
            onClick={prev}
            aria-label="Banniere precedente"
            className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/80 hover:bg-white rounded-full shadow flex items-center justify-center transition-colors"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={next}
            aria-label="Banniere suivante"
            className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/80 hover:bg-white rounded-full shadow flex items-center justify-center transition-colors"
          >
            <ChevronRight size={18} />
          </button>
        </>
      )}

      {/* Dots */}
      {banners.length > 1 && (
        <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-2">
          {banners.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              aria-label={`Aller au slide ${i + 1}`}
              className={cn(
                "w-2 h-2 rounded-full transition-colors",
                i === current ? "bg-white" : "bg-white/40"
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}
