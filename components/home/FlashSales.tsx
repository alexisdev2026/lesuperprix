"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Zap } from "lucide-react";
import { Product } from "@/types";
import { formatCountdown } from "@/lib/utils";
import ProductCard from "@/components/product/ProductCard";

interface FlashSalesProps {
  products: Product[];
}

export default function FlashSales({ products }: FlashSalesProps) {
  const flashProducts = products.filter((p) => p.isFlashSale && p.flashSaleEndsAt);

  // Get earliest flash sale end time for global countdown
  const earliestEnd = flashProducts.reduce<string | undefined>((min, p) => {
    if (!p.flashSaleEndsAt) return min;
    if (!min) return p.flashSaleEndsAt;
    return p.flashSaleEndsAt < min ? p.flashSaleEndsAt : min;
  }, undefined);

  const [countdown, setCountdown] = useState(earliestEnd ? formatCountdown(earliestEnd) : "");

  useEffect(() => {
    if (!earliestEnd) return;
    const interval = setInterval(() => {
      setCountdown(formatCountdown(earliestEnd));
    }, 1000);
    return () => clearInterval(interval);
  }, [earliestEnd]);

  if (!flashProducts.length) return null;

  return (
    <section aria-labelledby="flash-sales-heading">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <h2
            id="flash-sales-heading"
            className="font-display text-xl md:text-2xl font-extrabold text-gray-900 flex items-center gap-2"
          >
            <Zap size={24} className="text-yellow-400 fill-yellow-400" />
            Ventes Flash
          </h2>
          {countdown && countdown !== "Terminé" && (
            <div className="bg-gray-900 text-white text-xs font-bold px-3 py-1 rounded-full font-display tracking-wider">
              {countdown}
            </div>
          )}
        </div>
        <Link
          href="/ventes-flash"
          className="text-sm text-brand-orange font-semibold hover:underline"
        >
          Voir tout
        </Link>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
        {flashProducts.map((product) => (
          <div key={product.id} className="min-w-[200px] md:min-w-[220px] flex-shrink-0">
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </section>
  );
}
