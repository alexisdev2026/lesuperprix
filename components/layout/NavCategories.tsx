"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { useEffect, useState, useRef, useCallback } from "react";
import { HiBolt, HiChevronLeft, HiChevronRight } from "react-icons/hi2";
import { categoriesApi } from "@/lib/api";
import CategoryIcon from "@/components/ui/CategoryIcon";
import { cn } from "@/lib/utils";

interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
}

export default function NavCategories() {
  const pathname = usePathname();
  const [categories, setCategories] = useState<Category[]>([]);
  const [canLeft, setCanLeft]   = useState(false);
  const [canRight, setCanRight] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    categoriesApi.list()
      .then((res) => {
        const raw = res as { data?: Category[] } | Category[];
        setCategories(Array.isArray(raw) ? raw : (raw as { data?: Category[] }).data ?? []);
      })
      .catch(() => {});
  }, []);

  const updateArrows = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateArrows();
    const el = scrollRef.current;
    if (!el) return;
    el.addEventListener("scroll", updateArrows, { passive: true });
    const ro = new ResizeObserver(updateArrows);
    ro.observe(el);
    return () => { el.removeEventListener("scroll", updateArrows); ro.disconnect(); };
  }, [categories, updateArrows]);

  const scroll = (dir: "left" | "right") => {
    scrollRef.current?.scrollBy({ left: dir === "left" ? -240 : 240, behavior: "smooth" });
  };

  return (
    <nav aria-label="Catégories" className="bg-brand-navy border-t border-white/10">
      <div className="max-w-[1400px] mx-auto relative flex items-stretch">

        {/* Chevron gauche */}
        {canLeft && (
          <button
            onClick={() => scroll("left")}
            aria-label="Défiler à gauche"
            className="flex-shrink-0 w-9 self-stretch flex items-center justify-center z-10"
          >
            <span className="w-6 h-6 rounded-full bg-white text-brand-navy shadow flex items-center justify-center hover:bg-gray-100 transition-colors">
              <HiChevronLeft size={14} />
            </span>
          </button>
        )}

        {/* Liste scrollable */}
        <div
          ref={scrollRef}
          className="flex flex-1 overflow-x-auto scrollbar-hide scroll-smooth"
        >
          <Link
            href="/ventes-flash"
            className={cn(
              "flex items-center gap-1 md:gap-1.5 px-3 md:px-4 py-2 md:py-2.5 text-xs md:text-sm font-bold whitespace-nowrap flex-shrink-0 border-b-2 transition-colors",
              pathname === "/ventes-flash"
                ? "text-brand-orange border-brand-orange"
                : "text-brand-orange/80 hover:text-brand-orange border-transparent"
            )}
          >
            <HiBolt size={13} />
            Ventes Flash
          </Link>
          {categories.map((cat) => {
            const href = `/categories/${cat.slug}`;
            const active = pathname === href || pathname.startsWith(href + "/");
            return (
              <Link
                key={cat.id}
                href={href}
                className={cn(
                  "flex items-center gap-1 md:gap-1.5 px-3 md:px-4 py-2 md:py-2.5 text-xs md:text-sm font-medium whitespace-nowrap transition-colors flex-shrink-0 border-b-2",
                  active
                    ? "text-white border-brand-orange"
                    : "text-white/65 hover:text-white border-transparent"
                )}
              >
                <CategoryIcon icon={cat.icon} size={13} className="hidden sm:block" />
                <span>{cat.name}</span>
              </Link>
            );
          })}
          <Link
            href="/aide"
            className="flex items-center gap-1 md:gap-1.5 px-3 md:px-4 py-2 md:py-2.5 text-xs md:text-sm font-medium whitespace-nowrap text-white/50 hover:text-white border-b-2 border-transparent transition-colors flex-shrink-0 ml-auto"
          >
            Aide
          </Link>
        </div>

        {/* Chevron droit */}
        {canRight && (
          <button
            onClick={() => scroll("right")}
            aria-label="Défiler à droite"
            className="flex-shrink-0 w-9 self-stretch flex items-center justify-center z-10"
          >
            <span className="w-6 h-6 rounded-full bg-white text-brand-navy shadow flex items-center justify-center hover:bg-gray-100 transition-colors">
              <HiChevronRight size={14} />
            </span>
          </button>
        )}

      </div>
    </nav>
  );
}
