"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { HiBolt, HiClock, HiArrowRight } from "react-icons/hi2";
import { Product } from "@/types";
import { formatCountdown } from "@/lib/utils";
import ProductCard from "@/components/product/ProductCard";

interface FlashSalesProps {
  products: Product[];
}

export default function FlashSales({ products }: FlashSalesProps) {
  const flashProducts = products.filter((p) => p.isFlashSale && p.flashSaleEndsAt);

  const earliestEnd = flashProducts.reduce<string | undefined>((min, p) => {
    if (!p.flashSaleEndsAt) return min;
    if (!min) return p.flashSaleEndsAt;
    return p.flashSaleEndsAt < min ? p.flashSaleEndsAt : min;
  }, undefined);

  const [countdown, setCountdown] = useState("");

  useEffect(() => {
    if (!earliestEnd) return;
    setCountdown(formatCountdown(earliestEnd));
    const interval = setInterval(() => setCountdown(formatCountdown(earliestEnd)), 1000);
    return () => clearInterval(interval);
  }, [earliestEnd]);

  return (
    <section>
      {/* Flash urgency strip */}
      {countdown && countdown !== "Terminé" && (
        <div className="bg-gradient-to-r from-brand-orange to-orange-500 rounded-2xl px-5 py-3 flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <HiBolt size={18} className="text-white animate-pulse" />
            <span className="text-white font-bold text-sm font-sans">
              🔥 Offres limitées — commandez avant la fin !
            </span>
          </div>
          <div className="flex items-center gap-2 bg-white/20 rounded-xl px-3 py-1.5 flex-shrink-0">
            <HiClock size={14} className="text-white" />
            <span className="text-white font-extrabold font-display text-sm tabular-nums">{countdown}</span>
          </div>
        </div>
      )}

      {/* Section header */}
      <div className="flex items-end justify-between mb-6">
        <div>
          <span className="inline-block text-xs font-bold text-brand-orange uppercase tracking-widest mb-1.5 font-sans">
            — Produits Phares
          </span>
          <h2 className="font-display text-2xl md:text-3xl font-extrabold text-gray-900">
            Les meilleures ventes
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/ventes-flash"
            className="hidden sm:flex items-center gap-1.5 text-brand-navy text-sm font-bold hover:underline underline-offset-4 mr-2"
          >
            Voir tout
            <HiArrowRight size={15} />
          </Link>
          <button aria-label="Précédent" className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:border-brand-navy hover:text-brand-navy transition-colors">
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4"><path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
          </button>
          <button aria-label="Suivant" className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:border-brand-navy hover:text-brand-navy transition-colors">
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4"><path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd"/></svg>
          </button>
        </div>
      </div>

      {/* Produits */}
      {flashProducts.length > 0 ? (
        <>
          <div className="relative lg:hidden">
            <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
              {flashProducts.map((p) => (
                <div key={p.id} className="min-w-[210px] flex-shrink-0">
                  <ProductCard product={p} />
                </div>
              ))}
            </div>
            <div className="absolute right-0 top-0 bottom-2 w-14 bg-gradient-to-l from-[#F7F7F5] to-transparent pointer-events-none" />
          </div>
          <div className="hidden lg:grid lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {flashProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </>
      ) : (
        <div className="bg-brand-cream rounded-2xl py-12 text-center">
          <span className="w-16 h-16 rounded-2xl bg-brand-navy/10 flex items-center justify-center mx-auto mb-4">
            <HiBolt size={30} className="text-brand-navy" />
          </span>
          <p className="font-display font-bold text-gray-800">Aucune vente flash en cours</p>
          <p className="text-sm text-gray-400 font-sans mt-1">Revenez bientôt pour des offres exceptionnelles</p>
        </div>
      )}
    </section>
  );
}
