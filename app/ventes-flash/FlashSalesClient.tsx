"use client";

import { useState, useEffect, useMemo } from "react";
import { Zap } from "lucide-react";
import { Product } from "@/types";
import ProductCard from "@/components/product/ProductCard";
import { ProductCardSkeleton } from "@/components/ui/Skeleton";

interface FlashSalesClientProps {
  products: Product[];
}

interface TimeLeft {
  hours: number;
  minutes: number;
  seconds: number;
}

function parseTimeLeft(endsAt: string): TimeLeft {
  const diff = new Date(endsAt).getTime() - Date.now();
  if (diff <= 0) return { hours: 0, minutes: 0, seconds: 0 };
  return {
    hours: Math.floor(diff / 3_600_000),
    minutes: Math.floor((diff % 3_600_000) / 60_000),
    seconds: Math.floor((diff % 60_000) / 1_000),
  };
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function TimeBlock({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="bg-gray-900 text-white font-display font-bold text-2xl md:text-3xl w-16 md:w-20 h-16 md:h-20 rounded-lg flex items-center justify-center shadow-inner">
        {pad(value)}
      </div>
      <span className="text-xs text-gray-500 font-sans uppercase tracking-wide">
        {label}
      </span>
    </div>
  );
}

function StockBar({ stock }: { stock: number }) {
  const maxStock = 50;
  const pct = Math.min(100, Math.round((stock / maxStock) * 100));
  const barColor =
    pct <= 20
      ? "bg-red-500"
      : pct <= 50
      ? "bg-yellow-400"
      : "bg-brand-orange";

  return (
    <div className="flex items-center gap-2 text-xs font-sans">
      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-gray-600 whitespace-nowrap">
        {stock} restant{stock > 1 ? "s" : ""}
      </span>
    </div>
  );
}

export default function FlashSalesClient({ products }: FlashSalesClientProps) {
  const [mounted, setMounted] = useState(false);
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({ hours: 0, minutes: 0, seconds: 0 });

  // Nearest deadline among flash products
  const nearestEndsAt = useMemo(() => {
    const dates = products
      .filter((p) => p.flashSaleEndsAt)
      .map((p) => new Date(p.flashSaleEndsAt!).getTime());
    if (!dates.length) return null;
    return new Date(Math.min(...dates)).toISOString();
  }, [products]);

  useEffect(() => {
    setMounted(true);
    if (!nearestEndsAt) return;

    const tick = () => setTimeLeft(parseTimeLeft(nearestEndsAt));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [nearestEndsAt]);

  // Sort by discount descending
  const sorted = useMemo(
    () => [...products].sort((a, b) => (b.discount ?? 0) - (a.discount ?? 0)),
    [products]
  );

  const isExpired =
    mounted && timeLeft.hours === 0 && timeLeft.minutes === 0 && timeLeft.seconds === 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero bandeau */}
      <section className="bg-gradient-to-r from-brand-orange to-red-600 text-white">
        <div className="max-w-7xl mx-auto px-4 py-10 md:py-14 text-center">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Zap size={32} className="fill-yellow-300 text-yellow-300" />
            <h1 className="font-display font-extrabold text-3xl md:text-5xl tracking-tight">
              Ventes Flash
            </h1>
            <Zap size={32} className="fill-yellow-300 text-yellow-300" />
          </div>
          <p className="font-sans text-base md:text-lg text-orange-100 mb-8">
            Offres limitees — jusqu'a -40% sur une selection de produits
          </p>

          {/* Countdown */}
          {nearestEndsAt && !isExpired ? (
            <>
              <p className="text-sm text-orange-200 font-sans mb-4 uppercase tracking-widest">
                Fin de la vente dans
              </p>
              <div className="flex items-center justify-center gap-3 md:gap-5">
                {mounted ? (
                  <>
                    <TimeBlock value={timeLeft.hours} label="Heures" />
                    <span className="text-3xl font-display font-bold text-orange-200 self-start mt-4">
                      :
                    </span>
                    <TimeBlock value={timeLeft.minutes} label="Minutes" />
                    <span className="text-3xl font-display font-bold text-orange-200 self-start mt-4">
                      :
                    </span>
                    <TimeBlock value={timeLeft.seconds} label="Secondes" />
                  </>
                ) : (
                  /* SSR placeholder — 3 skeleton blocks */
                  <>
                    <div className="w-16 md:w-20 h-16 md:h-20 rounded-lg bg-gray-800 animate-pulse" />
                    <span className="text-3xl font-display font-bold text-orange-200 self-start mt-4">:</span>
                    <div className="w-16 md:w-20 h-16 md:h-20 rounded-lg bg-gray-800 animate-pulse" />
                    <span className="text-3xl font-display font-bold text-orange-200 self-start mt-4">:</span>
                    <div className="w-16 md:w-20 h-16 md:h-20 rounded-lg bg-gray-800 animate-pulse" />
                  </>
                )}
              </div>
            </>
          ) : nearestEndsAt && isExpired ? (
            <p className="text-lg font-display font-bold text-yellow-300">
              Vente terminee — Revenez demain a 8h
            </p>
          ) : null}
        </div>
      </section>

      {/* Body */}
      <section className="max-w-7xl mx-auto px-4 py-8">
        {products.length === 0 ? (
          /* Empty state */
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <Zap size={56} className="text-gray-300" />
            <p className="font-display text-xl font-bold text-gray-400">
              Aucune vente flash en ce moment
            </p>
            <p className="font-sans text-gray-400 text-sm">
              Revenez demain a 8h pour decouvrir nos offres
            </p>
          </div>
        ) : (
          <>
            {/* Count + stock summary */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-6">
              <h2 className="font-display font-bold text-xl md:text-2xl text-gray-800">
                {sorted.length} offre{sorted.length > 1 ? "s" : ""} disponible
                {sorted.length > 1 ? "s" : ""}
              </h2>
              <div className="w-full md:w-64">
                <p className="text-xs text-gray-500 font-sans mb-1">
                  Stock global des articles flash
                </p>
                <StockBar
                  stock={sorted.reduce((acc, p) => acc + p.stock, 0)}
                />
              </div>
            </div>

            {/* Per-product stock bars + grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {sorted.map((product) => (
                <div key={product.id} className="flex flex-col gap-2">
                  <ProductCard product={product} />
                  <StockBar stock={product.stock} />
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
