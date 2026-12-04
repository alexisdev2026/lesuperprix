"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { HiHeart, HiShoppingCart, HiStar } from "react-icons/hi2";
import { Product } from "@/types";
import { useCartStore } from "@/store/cart";
import { useWishlistStore } from "@/store/wishlist";
import { formatFCFA, formatCountdown, cn } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
  className?: string;
}

export default function ProductCard({ product, className }: ProductCardProps) {
  const addItem     = useCartStore((s) => s.addItem);
  const toggle      = useWishlistStore((s) => s.toggle);
  const isWishedRaw = useWishlistStore((s) => s.has(product.id));
  const [mounted,   setMounted]   = useState(false);
  const [countdown, setCountdown] = useState("");
  const [imgError,  setImgError]  = useState(false);

  useEffect(() => { setMounted(true); }, []);
  const isWished = mounted && isWishedRaw;

  useEffect(() => {
    if (!product.isFlashSale || !product.flashSaleEndsAt) return;
    const update = () => setCountdown(formatCountdown(product.flashSaleEndsAt!));
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [product.isFlashSale, product.flashSaleEndsAt]);

  const hasDiscount = product.originalPrice && product.originalPrice > product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.originalPrice! - product.price) / product.originalPrice!) * 100)
    : 0;
  const isOutOfStock = product.stock === 0;

  const rating = product.avgRating ?? 0;
  const roundedRating = Math.round(rating);

  return (
    <div className={cn("group bg-white rounded-2xl overflow-hidden border border-gray-100 hover:border-brand-orange/20 hover:shadow-lg transition-all duration-300 flex flex-col", className)}>

      {/* ── Image ── */}
      <div className="relative overflow-hidden bg-brand-cream aspect-[4/3]">
        <Link href={`/produit/${product.slug}`} aria-label={product.name} className="absolute inset-0">
          {!imgError && product.images[0] ? (
            <img
              src={product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <div className="flex flex-col items-center gap-2">
                <div className="w-16 h-16 rounded-2xl bg-white shadow-sm border border-gray-100 flex items-center justify-center">
                  <span className="font-display font-extrabold text-2xl text-brand-navy/30">
                    {product.name.charAt(0)}
                  </span>
                </div>
                <Link
                  href={`/recherche?marque=${encodeURIComponent(product.brand)}`}
                  className="text-[10px] text-gray-400 uppercase tracking-widest font-sans hover:text-brand-orange transition-colors"
                  onClick={(e) => e.stopPropagation()}
                >
                  {product.brand}
                </Link>
              </div>
            </div>
          )}
          <div className="absolute inset-0 bg-brand-navy/0 group-hover:bg-brand-navy/35 transition-all duration-300 flex items-end justify-center pb-3 pointer-events-none">
            <span className="text-white text-xs font-bold font-sans px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-sm opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
              Voir le produit →
            </span>
          </div>
        </Link>

        {/* Discount badge */}
        {discountPct > 0 && (
          <span className="absolute top-3 left-3 bg-red-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-full">
            -{discountPct}%
          </span>
        )}
        {product.isFlashSale && !discountPct && (
          <span className="absolute top-3 left-3 bg-brand-orange text-white text-[11px] font-bold px-2.5 py-1 rounded-full">
            Flash
          </span>
        )}

        {/* Wishlist */}
        <button
          onClick={() => toggle(product)}
          aria-label={isWished ? "Retirer des favoris" : "Ajouter aux favoris"}
          className="absolute top-3 right-3 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full shadow-sm flex items-center justify-center hover:scale-110 transition-all"
        >
          <HiHeart
            size={15}
            className={isWished ? "fill-red-500 text-red-500" : "text-gray-400"}
          />
        </button>

        {/* Flash timer */}
        {product.isFlashSale && countdown && countdown !== "Terminé" && (
          <div className="absolute bottom-0 inset-x-0 bg-brand-navy/90 text-white text-[11px] font-bold py-1 text-center tracking-wide">
            ⏱ {countdown}
          </div>
        )}
      </div>

      {/* ── Content ── */}
      <div className="p-4 flex flex-col flex-1 gap-1.5">

        {/* Brand */}
        {product.brand && (
          <Link
            href={`/recherche?marque=${encodeURIComponent(product.brand)}`}
            className="text-[11px] text-brand-navy font-bold uppercase tracking-wider font-sans hover:text-brand-orange transition-colors self-start"
          >
            {product.brand}
          </Link>
        )}

        {/* Name */}
        <Link href={`/produit/${product.slug}`}>
          <p className="text-sm font-semibold text-gray-800 line-clamp-2 font-sans leading-snug hover:text-brand-navy transition-colors">
            {product.name}
          </p>
        </Link>

        {/* Stars */}
        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-0.5">
            {[1,2,3,4,5].map((s) => (
              <HiStar
                key={s}
                size={12}
                className={s <= roundedRating ? "text-brand-orange fill-brand-orange" : "text-gray-200 fill-gray-200"}
              />
            ))}
          </div>
          {product.reviewCount > 0 && (
            <span className="text-[11px] text-gray-400 font-sans">({product.reviewCount})</span>
          )}
        </div>

        {/* Price */}
        <div className="flex items-baseline gap-2 mt-1">
          <span className="font-display font-extrabold text-brand-orange text-lg">
            {formatFCFA(product.price)}
          </span>
          {hasDiscount && (
            <span className="text-xs text-gray-400 line-through font-sans">
              {formatFCFA(product.originalPrice!)}
            </span>
          )}
        </div>

        {/* Flash progress */}
        {product.isFlashSale && (
          <div className="mt-1.5">
            {(() => {
              const total = product.soldCount + product.stock;
              const pct = total > 0 ? Math.min(100, Math.round((product.soldCount / total) * 100)) : 0;
              return (
                <>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-brand-orange rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                  <p className="text-[10px] text-gray-400 mt-1 font-sans">
                    {product.stock <= 5 ? `⚠️ Plus que ${product.stock} restants !` : `${pct}% vendus`}
                  </p>
                </>
              );
            })()}
          </div>
        )}

        {/* Add to cart */}
        <button
          onClick={() => addItem(product)}
          disabled={isOutOfStock}
          aria-label={`Ajouter ${product.name} au panier`}
          className={cn(
            "mt-auto w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all duration-200",
            isOutOfStock
              ? "bg-gray-100 text-gray-400 cursor-not-allowed"
              : "bg-brand-orange text-white hover:bg-orange-600 active:scale-[0.98] shadow-sm hover:shadow-md"
          )}
        >
          <HiShoppingCart size={15} />
          {isOutOfStock ? "Rupture de stock" : "Ajouter au panier"}
        </button>
      </div>
    </div>
  );
}
