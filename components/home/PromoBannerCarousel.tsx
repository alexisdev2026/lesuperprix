"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { HiArrowRight, HiChevronLeft, HiChevronRight } from "react-icons/hi2";
import type { Banner } from "@/types";

const FALLBACK_BANNERS: Banner[] = [
  {
    id: "promo-1",
    type: "PROMO",
    bg: "#0D1A2E",
    title: "Jusqu'à -30% sur une sélection de produits",
    subtitle: "Équipez-vous avec les meilleures marques et profitez de nos offres limitées. Payez cash à la livraison.",
    ctaLabel: "Voir l'offre",
    link: "/ventes-flash",
    imageUrl: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=1400&q=90",
  },
  {
    id: "promo-2",
    type: "PROMO",
    bg: "#1A3A5C",
    title: "Nouveaux smartphones — livrés en 24h",
    subtitle: "Les derniers modèles en stock directement à Abidjan. Zéro avance, payez le livreur à réception.",
    ctaLabel: "Voir les smartphones",
    link: "/categories/telephones",
    imageUrl: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=1400&q=90",
  },
  {
    id: "promo-3",
    type: "PROMO",
    bg: "#1A4A1A",
    title: "Mode & accessoires — nouvelle collection",
    subtitle: "Vêtements, chaussures et accessoires tendance livrés chez vous partout en Côte d'Ivoire.",
    ctaLabel: "Explorer la mode",
    link: "/categories/mode-femme",
    imageUrl: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=1400&q=90",
  },
];

const INTERVAL = 6000;

interface Props {
  banners?: Banner[];
}

export default function PromoBannerCarousel({ banners }: Props) {
  const slides = banners && banners.length > 0 ? banners : FALLBACK_BANNERS;
  const [current, setCurrent]   = useState(0);
  const [progress, setProgress] = useState(0);
  const [paused, setPaused]     = useState(false);
  const timerRef  = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef    = useRef<number>(0);
  const startRef  = useRef<number>(0);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  const goTo = (idx: number) => {
    setCurrent(idx);
    setProgress(0);
  };
  const next = () => goTo((current + 1) % slides.length);
  const prev = () => goTo((current - 1 + slides.length) % slides.length);

  // Progress bar + auto-advance
  useEffect(() => {
    if (slides.length <= 1) return;
    setProgress(0);
    startRef.current = Date.now();

    const tick = () => {
      if (!pausedRef.current) {
        const elapsed = Date.now() - startRef.current;
        const pct = Math.min(100, (elapsed / INTERVAL) * 100);
        setProgress(pct);
      } else {
        // freeze start so progress resumes from where it was
        startRef.current = Date.now() - (progress / 100) * INTERVAL;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    timerRef.current = setInterval(() => {
      if (!pausedRef.current) {
        setCurrent((c) => (c + 1) % slides.length);
        setProgress(0);
        startRef.current = Date.now();
      }
    }, INTERVAL);

    return () => {
      cancelAnimationFrame(rafRef.current);
      if (timerRef.current) clearInterval(timerRef.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, slides.length]);

  const slide = slides[current];

  return (
    <section
      className="relative rounded-3xl overflow-hidden text-white"
      style={{ height: 300 }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Background images */}
      {slides.map((s, i) => (
        <div
          key={s.id}
          aria-hidden={i !== current}
          className="absolute inset-0 transition-opacity duration-700"
          style={{ opacity: i === current ? 1 : 0 }}
        >
          {s.imageUrl && (
            <img
              src={s.imageUrl}
              alt=""
              className="absolute inset-0 w-full h-full object-cover"
              draggable={false}
            />
          )}
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(100deg, ${s.bg ?? "#0D1A2E"}F0 0%, ${s.bg ?? "#0D1A2E"}BB 45%, ${s.bg ?? "#0D1A2E"}55 75%, transparent 100%)`,
            }}
          />
        </div>
      ))}

      {/* Contenu */}
      <div className="relative z-20 h-full flex flex-col justify-center px-10 md:px-16 max-w-xl">
        <span className="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur-sm text-white text-xs font-bold px-3 py-1.5 rounded-full mb-4 font-sans w-fit border border-white/20">
          <span className="w-1.5 h-1.5 rounded-full bg-brand-orange animate-pulse" />
          Offre spéciale
        </span>

        <h2 className="font-display font-extrabold text-2xl md:text-4xl text-white leading-tight mb-3 transition-opacity duration-500">
          {slide.title}
        </h2>

        {slide.subtitle && (
          <p className="text-white/65 font-sans text-sm leading-relaxed mb-6 max-w-md line-clamp-2">
            {slide.subtitle}
          </p>
        )}

        <Link
          href={slide.link}
          className="inline-flex items-center gap-2 bg-brand-orange hover:bg-orange-500 active:scale-95 text-white font-bold font-sans px-6 py-3 rounded-full transition-all shadow-lg w-fit text-sm"
        >
          {slide.ctaLabel ?? "Voir l'offre"}
          <HiArrowRight size={15} />
        </Link>
      </div>

      {/* Flèches */}
      {slides.length > 1 && (
        <>
          <button
            onClick={prev}
            aria-label="Slide précédent"
            className="absolute left-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-black/30 hover:bg-black/50 border border-white/20 flex items-center justify-center backdrop-blur-sm transition-colors"
          >
            <HiChevronLeft size={20} className="text-white" />
          </button>
          <button
            onClick={next}
            aria-label="Slide suivant"
            className="absolute right-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-black/30 hover:bg-black/50 border border-white/20 flex items-center justify-center backdrop-blur-sm transition-colors"
          >
            <HiChevronRight size={20} className="text-white" />
          </button>
        </>
      )}

      {/* Dots + compteur + barre de progression — centrés */}
      {slides.length > 1 && (
        <div className="absolute bottom-0 left-0 right-0 z-30 pb-4 flex flex-col items-center gap-2">
          <div className="flex items-center gap-3">
            <div className="flex gap-2">
              {slides.map((_, i) => (
                <button
                  key={i}
                  onClick={() => goTo(i)}
                  aria-label={`Slide ${i + 1}`}
                  className="rounded-full transition-all duration-300"
                  style={{
                    width:  i === current ? 28 : 10,
                    height: 10,
                    background: i === current ? "#F15A24" : "rgba(255,255,255,0.35)",
                  }}
                />
              ))}
            </div>
            <span className="text-white/50 text-xs font-bold font-sans tabular-nums">
              {current + 1}&nbsp;/&nbsp;{slides.length}
            </span>
          </div>
          <div className="w-32 h-0.5 bg-white/15 rounded-full overflow-hidden">
            <div
              className="h-full bg-brand-orange rounded-full"
              style={{ width: `${progress}%`, transition: "width 0.1s linear" }}
            />
          </div>
        </div>
      )}
    </section>
  );
}
