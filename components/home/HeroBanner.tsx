"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "@/lib/icons";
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
    if (banners.length <= 1) return;
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, [next, banners.length]);

  if (!banners.length) return (
    <div className="w-full h-full rounded-xl bg-gradient-to-br from-brand-navy via-brand-forest to-brand-cash" />
  );

  return (
    <div className="relative w-full h-full rounded-xl overflow-hidden">

      {/* Slides en fondu */}
      {banners.map((banner, i) => (
        <Link
          key={banner.id}
          href={banner.link}
          aria-label={banner.title}
          className={cn(
            "absolute inset-0 transition-opacity duration-700 ease-in-out cursor-pointer",
            i === current ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
          )}
        >
          {/* Fond image ou dégradé */}
          {banner.imageUrl ? (
            <>
              <img
                src={banner.imageUrl}
                alt={banner.title}
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/40" />
            </>
          ) : (
            <div className={`absolute inset-0 bg-gradient-to-r ${banner.bg}`} />
          )}

          {/* Contenu */}
          <div className="relative z-10 flex flex-col justify-center h-full px-4 md:px-14 max-w-lg">
            {banner.emoji && (
              <span className="text-3xl md:text-5xl block mb-2">{banner.emoji}</span>
            )}
            <h2 className="font-display text-xl sm:text-2xl md:text-4xl font-extrabold text-white mb-1.5 leading-tight drop-shadow">
              {banner.title}
            </h2>
            {banner.subtitle && (
              <p className="text-xs sm:text-sm md:text-base text-white/85 font-sans mb-3 drop-shadow line-clamp-2">
                {banner.subtitle}
              </p>
            )}
            {banner.ctaLabel && (
              <span className="inline-block self-start bg-white text-brand-orange font-bold px-4 py-2.5 sm:px-5 sm:py-3 rounded-full text-sm shadow-md">
                {banner.ctaLabel}
              </span>
            )}
          </div>
        </Link>
      ))}

      {/* Flèches */}
      {banners.length > 1 && (
        <>
          <button
            onClick={prev}
            aria-label="Slide précédent"
            className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 bg-white/80 hover:bg-white rounded-full shadow flex items-center justify-center transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={next}
            aria-label="Slide suivant"
            className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 bg-white/80 hover:bg-white rounded-full shadow flex items-center justify-center transition-colors"
          >
            <ChevronRight size={18} />
          </button>
        </>
      )}

      {/* Dots */}
      {banners.length > 1 && (
        <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-2 z-20">
          {banners.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              aria-label={`Slide ${i + 1}`}
              className={cn(
                "h-2 rounded-full transition-all duration-300",
                i === current ? "w-6 bg-white" : "w-2 bg-white/50"
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}
