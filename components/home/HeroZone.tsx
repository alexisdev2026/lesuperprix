"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import {
  HiChevronRight,
  HiChatBubbleLeftEllipsis,
  HiBuildingStorefront,
  HiQuestionMarkCircle,
} from "react-icons/hi2";
import HeroBanner from "@/components/home/HeroBanner";
import MiniCarousel from "@/components/home/MiniCarousel";
import CategoryIcon from "@/components/ui/CategoryIcon";
import type { Banner, Category } from "@/types";

interface HeroZoneProps {
  banners: Banner[];
  categories: Category[];
  promoBanners: Banner[];
}

export default function HeroZone({ banners, categories, promoBanners }: HeroZoneProps) {
  const [hoveredCat, setHoveredCat] = useState<Category | null>(null);
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleMouseEnter = (cat: Category) => {
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
    setHoveredCat(cat);
  };

  const handleMouseLeave = () => {
    leaveTimer.current = setTimeout(() => setHoveredCat(null), 150);
  };

  const handlePanelEnter = () => {
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
  };

  return (
    <div className="flex gap-2 h-48 md:h-72 lg:h-[400px]">

      {/* ── Menu catégories (gauche) ── */}
      <aside
        className="hidden lg:flex flex-col w-[200px] flex-shrink-0 bg-white rounded-xl border border-gray-100 shadow-sm relative overflow-visible"
        onMouseLeave={handleMouseLeave}
      >
        <div className="flex-1 overflow-y-auto overflow-x-visible">
          {categories.map((cat) => (
            <div
              key={cat.id}
              onMouseEnter={() => handleMouseEnter(cat)}
            >
              <Link
                href={`/categories/${cat.slug}`}
                className={`flex items-center gap-2.5 px-3 py-2.5 text-sm font-sans transition-colors border-b border-gray-50 last:border-0 group
                  ${hoveredCat?.id === cat.id
                    ? "bg-brand-navy/5 text-brand-navy"
                    : "text-gray-700 hover:bg-brand-navy/5 hover:text-brand-navy"
                  }`}
              >
                <CategoryIcon
                  icon={cat.icon}
                  size={16}
                  className={hoveredCat?.id === cat.id ? "text-brand-navy flex-shrink-0" : "text-gray-400 group-hover:text-brand-navy flex-shrink-0"}
                />
                <span className="truncate font-medium">{cat.name}</span>
                <HiChevronRight
                  size={13}
                  className={hoveredCat?.id === cat.id ? "ml-auto text-brand-navy flex-shrink-0" : "ml-auto text-gray-300 group-hover:text-brand-navy flex-shrink-0"}
                />
              </Link>
            </div>
          ))}
        </div>

        {/* ── Mega menu panel ── */}
        {hoveredCat && (
          <div
            className="absolute left-full top-0 z-50 w-[580px] min-h-full bg-white border border-gray-100 shadow-2xl"
            onMouseEnter={handlePanelEnter}
            onMouseLeave={handleMouseLeave}
          >
            {hoveredCat.children && hoveredCat.children.length > 0 ? (() => {
              // Découper les sous-catégories en colonnes de 5 max
              const cols: Category[][] = [];
              const chunkSize = Math.ceil(hoveredCat.children!.length / Math.ceil(hoveredCat.children!.length / 5));
              for (let i = 0; i < hoveredCat.children!.length; i += chunkSize) {
                cols.push(hoveredCat.children!.slice(i, i + chunkSize));
              }
              return (
                <div className="p-5 pb-0">
                  <div className="flex gap-8">
                    {cols.map((col, ci) => (
                      <div key={ci} className="flex-1 min-w-0">
                        {/* Titre de colonne — cliquable vers la catégorie */}
                        <Link
                          href={`/categories/${hoveredCat.slug}`}
                          className="block text-[11px] font-bold text-gray-800 uppercase tracking-wider pb-2 mb-2 border-b border-gray-200 hover:text-brand-navy transition-colors"
                        >
                          {ci === 0 ? hoveredCat.name : `${hoveredCat.name} — Suite`}
                        </Link>
                        <ul className="space-y-0.5">
                          {col.map((child) => (
                            <li key={child.id}>
                              <Link
                                href={`/categories/${child.slug}`}
                                className="block py-1.5 text-sm font-sans text-gray-500 hover:text-brand-navy transition-colors"
                              >
                                {child.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>

                  {/* Lien "TOUT" en bas */}
                  <div className="mt-4 pt-3 border-t border-gray-100">
                    <Link
                      href={`/categories/${hoveredCat.slug}`}
                      className="inline-flex items-center gap-1 text-sm font-bold text-brand-navy hover:underline uppercase tracking-wide"
                    >
                      TOUT {hoveredCat.name.toUpperCase()}
                      <HiChevronRight size={14} />
                    </Link>
                  </div>
                </div>
              );
            })() : (
              /* Pas de sous-catégories */
              <div className="p-8 text-center">
                <CategoryIcon icon={hoveredCat.icon} size={40} className="text-gray-200 mx-auto mb-3" />
                <p className="text-sm text-gray-400 font-sans mb-4">Tous les produits de cette catégorie</p>
                <Link
                  href={`/categories/${hoveredCat.slug}`}
                  className="inline-flex items-center gap-1 text-sm font-bold text-brand-navy hover:underline uppercase tracking-wide"
                >
                  TOUT {hoveredCat.name.toUpperCase()}
                  <HiChevronRight size={14} />
                </Link>
              </div>
            )}
          </div>
        )}
      </aside>

      {/* ── Hero carousel (centre) ── */}
      <div className="flex-1 min-w-0 h-full">
        <HeroBanner banners={banners} />
      </div>

      {/* ── Encart info + mini carousel (droite) ── */}
      <aside className="hidden lg:flex flex-col w-[190px] flex-shrink-0 gap-2 h-full">

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <Link href="/aide" className="flex items-start gap-2.5 px-3 py-3 hover:bg-gray-50 transition-colors border-b border-gray-100">
            <span className="w-8 h-8 rounded-lg bg-brand-navy/10 flex items-center justify-center flex-shrink-0">
              <HiQuestionMarkCircle size={16} className="text-brand-orange" />
            </span>
            <div>
              <p className="text-xs font-semibold text-gray-800 leading-tight">Centre d'assistance</p>
              <p className="text-[11px] text-gray-400 font-sans mt-0.5">Guide du service client</p>
            </div>
          </Link>

          <Link href="/contact" className="flex items-start gap-2.5 px-3 py-3 hover:bg-gray-50 transition-colors border-b border-gray-100">
            <span className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center flex-shrink-0">
              <HiChatBubbleLeftEllipsis size={16} className="text-green-600" />
            </span>
            <div>
              <p className="text-xs font-semibold text-gray-800 leading-tight">Chat support</p>
              <p className="text-[11px] text-gray-400 font-sans mt-0.5">Répondons en direct</p>
            </div>
          </Link>

          <Link href="/vendeur/inscription" className="flex items-start gap-2.5 px-3 py-3 hover:bg-gray-50 transition-colors">
            <span className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
              <HiBuildingStorefront size={16} className="text-brand-navy" />
            </span>
            <div>
              <p className="text-xs font-semibold text-gray-800 leading-tight">Vendre sur Le Super Prix</p>
              <p className="text-[11px] text-gray-400 font-sans mt-0.5">Ouvrez votre boutique</p>
            </div>
          </Link>
        </div>

        <div className="flex-1 flex flex-col min-h-0">
          <MiniCarousel banners={promoBanners} />
        </div>
      </aside>

    </div>
  );
}
