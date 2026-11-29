"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import type { Banner } from "@/types";

interface MiniCarouselProps {
  banners: Banner[];
}

export default function MiniCarousel({ banners }: MiniCarouselProps) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setCurrent((c) => (c + 1) % banners.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [banners.length]);

  if (!banners.length) {
    return (
      <div className="w-full flex-1 min-h-[120px] rounded-xl bg-gray-100 flex flex-col items-center justify-center gap-2">
        <span className="text-2xl opacity-20">🛍️</span>
        <p className="text-[10px] text-gray-400 font-sans uppercase tracking-widest">Bannière FLASH</p>
      </div>
    );
  }

  return (
    <div className="relative w-full flex-1 min-h-[120px] rounded-xl overflow-hidden">
      {banners.map((banner, i) => (
        <Link
          key={banner.id}
          href={banner.link}
          aria-label={banner.title}
          className={cn(
            "absolute inset-0 transition-opacity duration-700 ease-in-out",
            i === current ? "opacity-100 z-10" : "opacity-0 z-0"
          )}
        >
          {banner.imageUrl ? (
            <img
              src={banner.imageUrl}
              alt={banner.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className={`w-full h-full bg-gradient-to-br ${banner.bg}`} />
          )}

          {/* Overlay + texte */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          <div className="absolute bottom-0 inset-x-0 p-3 z-10">
            {banner.emoji && (
              <span className="text-2xl block mb-1">{banner.emoji}</span>
            )}
            <p className="font-display font-bold text-white text-xs leading-tight line-clamp-2">
              {banner.title}
            </p>
            {banner.ctaLabel && (
              <span className="inline-block mt-1.5 bg-brand-orange text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                {banner.ctaLabel}
              </span>
            )}
          </div>
        </Link>
      ))}

      {/* Dots */}
      {banners.length > 1 && (
        <div className="absolute bottom-2 right-2 flex gap-1 z-20">
          {banners.map((_, i) => (
            <button
              key={i}
              onClick={(e) => { e.preventDefault(); setCurrent(i); }}
              aria-label={`Slide ${i + 1}`}
              className={cn(
                "h-1.5 rounded-full transition-all duration-300",
                i === current ? "w-4 bg-white" : "w-1.5 bg-white/50"
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}
