import Link from "next/link";
import { PRODUCTS, CATEGORIES, BANNERS } from "@/lib/mock-data";
import HeroBanner from "@/components/home/HeroBanner";
import TrustBar from "@/components/home/TrustBar";
import CashBanner from "@/components/home/CashBanner";
import FlashSales from "@/components/home/FlashSales";
import ProductCard from "@/components/product/ProductCard";

export default function HomePage() {
  const newProducts = PRODUCTS.filter((p) => p.badge === "NEW").slice(0, 8);
  const bestSellers = [...PRODUCTS]
    .sort((a, b) => b.soldCount - a.soldCount)
    .slice(0, 8);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-10">
      {/* Hero */}
      <HeroBanner banners={BANNERS} />

      {/* Trust bar */}
      <TrustBar />

      {/* Cash banner */}
      <CashBanner />

      {/* Flash sales */}
      <FlashSales products={PRODUCTS} />

      {/* Categories populaires */}
      <section aria-labelledby="categories-heading">
        <h2
          id="categories-heading"
          className="font-display text-xl md:text-2xl font-extrabold text-gray-900 mb-4"
        >
          Catégories populaires
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              href={`/categories/${cat.slug}`}
              className="flex flex-col items-center gap-2 bg-gray-50 hover:bg-orange-50 border border-gray-100 hover:border-brand-orange rounded-xl py-5 px-3 text-center transition-colors group"
            >
              <span className="text-3xl" aria-hidden="true">
                {cat.icon}
              </span>
              <p className="font-display font-bold text-sm text-gray-800 group-hover:text-brand-orange transition-colors">
                {cat.name}
              </p>
              {cat.productCount !== undefined && (
                <p className="text-xs text-gray-400 font-sans">
                  {cat.productCount} produits
                </p>
              )}
            </Link>
          ))}
        </div>
      </section>

      {/* Nouveautes */}
      {newProducts.length > 0 && (
        <section aria-labelledby="new-heading">
          <div className="flex items-center justify-between mb-4">
            <h2
              id="new-heading"
              className="font-display text-xl md:text-2xl font-extrabold text-gray-900"
            >
              Nouveautés
            </h2>
            <Link
              href="/categories"
              className="text-sm text-brand-orange font-semibold hover:underline"
            >
              Voir tout
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {newProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Meilleures ventes */}
      <section aria-labelledby="bestsellers-heading">
        <div className="flex items-center justify-between mb-4">
          <h2
            id="bestsellers-heading"
            className="font-display text-xl md:text-2xl font-extrabold text-gray-900"
          >
            Meilleures ventes
          </h2>
          <Link
            href="/categories"
            className="text-sm text-brand-orange font-semibold hover:underline"
          >
            Voir tout
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {bestSellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
