"use client";

import Link from "next/link";
import { Heart } from "@/lib/icons";
import { useWishlistStore } from "@/store/wishlist";
import ProductCard from "@/components/product/ProductCard";
import Button from "@/components/ui/Button";

export default function FavorisPage() {
  const { items, remove } = useWishlistStore();

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between gap-3 mb-6">
        <h1 className="font-display text-xl md:text-2xl font-bold text-gray-900">
          Mes Favoris {items.length > 0 && <span className="text-gray-400">({items.length})</span>}
        </h1>
        {items.length > 0 && (
          <Button variant="outline" size="sm" onClick={() => items.forEach((p) => remove(p.id))}>
            Vider
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="text-center py-20">
          <Heart className="w-16 h-16 mx-auto mb-4 text-gray-200" />
          <p className="text-gray-500 mb-6">Aucun favori pour l&apos;instant</p>
          <Link href="/">
            <Button variant="primary">Découvrir des produits</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
