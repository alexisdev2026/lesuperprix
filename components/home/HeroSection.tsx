"use client";

import Link from "next/link";
import { useState, useEffect, useCallback } from "react";
import {
  HiArrowRight, HiTruck, HiShieldCheck, HiChatBubbleLeftRight,
  HiChevronLeft, HiChevronRight, HiBolt,
} from "react-icons/hi2";
import type { Category, Banner } from "@/types";

interface HeroSectionProps {
  categories: Category[];
  banners:    Banner[];
}

const STATIC_SLIDES = [
  {
    badge:       "Nouveauté",
    heading:     ["Le son qui", "vous accompagne", "partout"],
    highlight:   1,
    description: "Découvrez notre nouvelle collection d'écouteurs haut de gamme avec une qualité sonore exceptionnelle et un design moderne.",
    cta:         "Découvrir la collection",
    href:        "/categories/electronique",
    image:       "https://cdn.pixabay.com/photo/2020/09/23/20/28/headphones-5596990_640.jpg",
    accent:      "Feel the sound",
  },
  {
    badge:       "Tendance",
    heading:     ["Vos applis,", "votre vie,", "votre téléphone"],
    highlight:   2,
    description: "Smartphones dernière génération livrés à Abidjan en 24h. Payez cash à la livraison, aucune carte requise.",
    cta:         "Voir les smartphones",
    href:        "/categories/telephones",
    image:       "https://cdn.pixabay.com/photo/2022/12/28/06/04/oppo-7682243_1280.jpg",
    accent:      "Feel the tech",
  },
  {
    badge:       "Promo",
    heading:     ["Travaillez mieux,", "plus vite,", "plus fort"],
    highlight:   0,
    description: "PC portables et accessoires informatiques au meilleur prix. Livraison rapide partout à Abidjan.",
    cta:         "Voir l'informatique",
    href:        "/categories/informatique",
    image:       "https://cdn.pixabay.com/photo/2015/05/15/02/07/computer-767781_640.jpg",
    accent:      "Tech & Style",
  },
];

const TRUST = [
  { icon: HiTruck,               label: "Livraison rapide",   sub: "Partout à Abidjan" },
  { icon: HiShieldCheck,         label: "Paiement sécurisé",  sub: "100% fiable"       },
  { icon: HiChatBubbleLeftRight, label: "Service client 7/7", sub: "Toujours dispo"    },
];

export default function HeroSection({ categories: _c, banners }: HeroSectionProps) {
  const slides = banners.length >= 2
    ? banners.map((b, i) => ({
        badge:       "Nouveauté",
        heading:     [b.title],
        highlight:   -1,
        description: b.subtitle ?? "",
        cta:         b.ctaLabel ?? "Découvrir",
        href:        b.link,
        image:       b.imageUrl ?? STATIC_SLIDES[i % 3].image,
        accent:      "Le Super Prix.",
      }))
    : STATIC_SLIDES;

  const [current, setCurrent] = useState(0);

  const next = useCallback(() => setCurrent((c) => (c + 1) % slides.length), [slides.length]);
  const prev = () => setCurrent((c) => (c - 1 + slides.length) % slides.length);

  useEffect(() => {
    const t = setInterval(next, 5000);
    return () => clearInterval(t);
  }, [next]);

  const slide = slides[current];

  return (
    <section className="relative rounded-3xl overflow-hidden" style={{ minHeight: 440 }}>

      {/* ══ Image de fond (background) ══ */}
      {slides.map((s, i) => (
        <div
          key={i}
          className="absolute inset-0 transition-opacity duration-700"
          style={{
            opacity:          i === current ? 1 : 0,
            backgroundImage:  `url(${s.image})`,
            backgroundSize:   "cover",
            backgroundPosition: "center right",
          }}
        />
      ))}

      {/* Dégradé sombre sur toute la surface (lisibilité du texte) */}
      <div
        className="absolute inset-0"
        style={{
          background: "linear-gradient(90deg, rgba(13,26,46,0.92) 0%, rgba(13,26,46,0.75) 50%, rgba(13,26,46,0.35) 100%)",
        }}
      />

      {/* ══ Contenu ══ */}
      <div className="relative z-10 flex flex-col min-h-[380px]">

        {/* Texte centré verticalement */}
        <div className="flex-1 flex flex-col justify-center px-14 md:px-20 py-12 lg:py-16 max-w-2xl">

          {/* Badge */}
          <span className="inline-flex items-center gap-1.5 self-start bg-brand-orange text-white text-xs font-bold px-3 py-1.5 rounded-full mb-6 font-sans">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            {slide.badge}
          </span>

          {/* Titre */}
          <h1 className="font-display font-extrabold text-2xl md:text-3xl lg:text-4xl leading-tight text-white mb-5">
            {slide.heading.map((line, i) => (
              <span key={i} className={`block ${i === slide.highlight ? "text-brand-orange" : ""}`}>
                {line}
              </span>
            ))}
          </h1>

          <p className="text-white/70 font-sans text-sm md:text-base leading-relaxed mb-8 max-w-md">
            {slide.description}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={slide.href}
              className="inline-flex items-center gap-2.5 bg-brand-orange hover:bg-orange-500 text-white font-bold font-sans px-7 py-3.5 rounded-full transition-all shadow-lg hover:shadow-xl hover:scale-[1.03] active:scale-95"
            >
              {slide.cta}
              <HiArrowRight size={16} />
            </Link>
            <Link
              href="/ventes-flash"
              className="inline-flex items-center gap-2 text-white/80 hover:text-white font-semibold font-sans text-sm border border-white/25 hover:border-white/60 px-5 py-3.5 rounded-full transition-all backdrop-blur-sm"
            >
              <HiBolt size={14} />
              Ventes flash
            </Link>
          </div>
        </div>

        {/* Barre de confiance */}
        <div className="border-t border-white/15 px-14 md:px-20 py-4">
          <div className="flex flex-wrap gap-6 md:gap-10">
            {TRUST.map((t) => {
              const Icon = t.icon;
              return (
                <div key={t.label} className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center flex-shrink-0">
                    <Icon size={15} className="text-white" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-white/90 font-sans leading-tight">{t.label}</p>
                    <p className="text-[10px] text-white/50 font-sans">{t.sub}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ══ Flèches ══ */}
      <button
        onClick={prev}
        aria-label="Slide précédent"
        className="absolute left-4 top-[46%] -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/90 hover:bg-white shadow-md flex items-center justify-center transition-colors text-brand-navy"
      >
        <HiChevronLeft size={20} />
      </button>
      <button
        onClick={next}
        aria-label="Slide suivant"
        className="absolute right-4 top-[46%] -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/90 hover:bg-white shadow-md flex items-center justify-center transition-colors text-brand-navy"
      >
        <HiChevronRight size={20} />
      </button>

      {/* ══ Dots ══ */}
      <div className="absolute z-20 flex gap-2" style={{ bottom: "68px", left: "50%", transform: "translateX(-50%)" }}>
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            aria-label={`Slide ${i + 1}`}
            className={`h-2 rounded-full transition-all duration-300 ${
              i === current ? "w-6 bg-brand-orange" : "w-2 bg-white/40"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
