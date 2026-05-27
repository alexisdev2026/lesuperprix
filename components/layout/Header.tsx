"use client";

import Link from "next/link";
import { Search, User, Heart, ShoppingCart } from "lucide-react";
import { useCartStore } from "@/store/cart";
import { useWishlistStore } from "@/store/wishlist";
import { useUIStore } from "@/store/ui";
import { cn } from "@/lib/utils";
import CartDrawer from "@/components/cart/CartDrawer";

export default function Header() {
  const itemCount = useCartStore((s) => s.itemCount());
  const wishCount = useWishlistStore((s) => s.count());
  const openCart = useUIStore((s) => s.openCart);

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">
        {/* Logo */}
        <Link
          href="/"
          className="font-display text-2xl font-extrabold text-brand-orange flex-shrink-0"
        >
          Ofonanci
        </Link>

        {/* Search bar — desktop */}
        <div className="hidden md:flex flex-1 max-w-2xl mx-auto">
          <div className="relative w-full">
            <input
              type="search"
              placeholder="Chercher un produit, une marque..."
              className="w-full border border-gray-200 rounded-full pl-4 pr-12 py-2 text-sm font-sans focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange"
            />
            <button
              aria-label="Lancer la recherche"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-brand-orange transition-colors"
            >
              <Search size={18} />
            </button>
          </div>
        </div>

        {/* Right icons */}
        <div className="flex items-center gap-2 ml-auto md:ml-0">
          <Link
            href="/connexion"
            aria-label="Mon compte"
            className="hidden sm:flex flex-col items-center gap-0.5 p-2 hover:text-brand-orange transition-colors text-gray-600"
          >
            <User size={22} />
            <span className="text-xs font-sans hidden lg:block">Compte</span>
          </Link>

          <Link
            href="/compte/favoris"
            aria-label={`Favoris (${wishCount})`}
            className={cn(
              "relative flex flex-col items-center gap-0.5 p-2 transition-colors text-gray-600 hover:text-brand-orange"
            )}
          >
            <Heart size={22} />
            {wishCount > 0 && (
              <BadgeCount count={wishCount} />
            )}
            <span className="text-xs font-sans hidden lg:block">Favoris</span>
          </Link>

          <button
            onClick={openCart}
            aria-label={`Panier (${itemCount} article${itemCount !== 1 ? "s" : ""})`}
            className="relative flex flex-col items-center gap-0.5 p-2 transition-colors text-gray-600 hover:text-brand-orange"
          >
            <ShoppingCart size={22} />
            {itemCount > 0 && (
              <BadgeCount count={itemCount} />
            )}
            <span className="text-xs font-sans hidden lg:block">Panier</span>
          </button>
        </div>
      </div>

      <CartDrawer />

      {/* Search bar — mobile */}
      <div className="md:hidden px-4 pb-3">
        <div className="relative">
          <input
            type="search"
            placeholder="Chercher un produit..."
            className="w-full border border-gray-200 rounded-full pl-4 pr-10 py-2 text-sm font-sans focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange"
          />
          <button
            aria-label="Lancer la recherche"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-brand-orange"
          >
            <Search size={16} />
          </button>
        </div>
      </div>
    </header>
  );
}

function BadgeCount({ count }: { count: number }) {
  return (
    <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-brand-orange text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1">
      {count > 99 ? "99+" : count}
    </span>
  );
}
