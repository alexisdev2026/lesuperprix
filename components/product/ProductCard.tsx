"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, Package, ShoppingCart } from "lucide-react";
import { Product } from "@/types";
import { useCartStore } from "@/store/cart";
import { useWishlistStore } from "@/store/wishlist";
import { formatFCFA, formatCountdown, cn } from "@/lib/utils";
import Badge from "@/components/ui/Badge";
import StarRating from "@/components/ui/StarRating";

interface ProductCardProps {
  product: Product;
  className?: string;
}

export default function ProductCard({ product, className }: ProductCardProps) {
  const addItem = useCartStore((s) => s.addItem);
  const toggle = useWishlistStore((s) => s.toggle);
  const isWished = useWishlistStore((s) => s.has(product.id));
  const [countdown, setCountdown] = useState<string>("");
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (!product.isFlashSale || !product.flashSaleEndsAt) return;
    const update = () => setCountdown(formatCountdown(product.flashSaleEndsAt!));
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [product.isFlashSale, product.flashSaleEndsAt]);

  const hasDiscount = product.originalPrice && product.originalPrice > product.price;
  const discountPct =
    hasDiscount
      ? Math.round(((product.originalPrice! - product.price) / product.originalPrice!) * 100)
      : 0;

  const badgeVariant = product.isFlashSale
    ? "FLASH"
    : product.badge ?? undefined;

  return (
    <div
      className={cn(
        "bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-200 flex flex-col",
        className
      )}
    >
      {/* Image zone */}
      <div className="relative">
        <Link href={`/produit/${product.slug}`} aria-label={`Voir ${product.name}`}>
          {!imgError && product.images[0] ? (
            <Image
              src={product.images[0]}
              alt={product.name}
              width={400}
              height={300}
              className="w-full h-48 object-cover"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="w-full h-48 bg-gray-100 flex items-center justify-center">
              <Package size={48} className="text-gray-300" />
            </div>
          )}
        </Link>

        {/* Badge */}
        {badgeVariant && (
          <div className="absolute top-2 left-2">
            <Badge variant={badgeVariant} />
          </div>
        )}

        {/* Wishlist button */}
        <button
          onClick={() => toggle(product)}
          aria-label={isWished ? "Retirer des favoris" : "Ajouter aux favoris"}
          className="absolute top-2 right-2 w-8 h-8 bg-white rounded-full shadow flex items-center justify-center hover:bg-gray-50 transition-colors"
        >
          <Heart
            size={16}
            className={cn(
              "transition-colors",
              isWished ? "fill-red-500 text-red-500" : "text-gray-400"
            )}
          />
        </button>

        {/* Flash countdown */}
        {product.isFlashSale && countdown && countdown !== "Terminé" && (
          <div className="absolute bottom-0 left-0 right-0 bg-yellow-400 text-gray-900 text-center text-xs font-bold py-1">
            Expire dans {countdown}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-3 flex flex-col flex-1 gap-1">
        <p className="text-xs text-gray-400 font-sans">{product.brand}</p>
        <Link href={`/produit/${product.slug}`}>
          <p className="text-sm font-semibold text-gray-800 line-clamp-2 font-sans leading-snug hover:text-brand-orange transition-colors">
            {product.name}
          </p>
        </Link>

        <StarRating rating={product.rating} count={product.reviewCount} size="sm" />

        {/* Pricing */}
        <div className="mt-1">
          <span className="text-base font-bold text-gray-900 font-display">
            {formatFCFA(product.price)}
          </span>
          {hasDiscount && (
            <span className="ml-2 text-xs text-gray-400 line-through font-sans">
              {formatFCFA(product.originalPrice!)}
            </span>
          )}
          {discountPct > 0 && (
            <span className="ml-1 text-xs text-red-500 font-bold">-{discountPct}%</span>
          )}
        </div>

        {/* Cash label */}
        <p className="text-xs text-brand-cash font-semibold">
          💵 Cash livraison
        </p>

        {/* Add to cart */}
        <button
          onClick={() => addItem(product)}
          disabled={product.stock === 0}
          aria-label={`Ajouter ${product.name} au panier`}
          className={cn(
            "mt-auto w-full flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-semibold transition-colors",
            product.stock === 0
              ? "bg-gray-100 text-gray-400 cursor-not-allowed"
              : "bg-brand-orange text-white hover:bg-orange-600 active:bg-orange-700"
          )}
        >
          <ShoppingCart size={14} />
          {product.stock === 0 ? "Rupture de stock" : "Ajouter au panier"}
        </button>
      </div>
    </div>
  );
}
