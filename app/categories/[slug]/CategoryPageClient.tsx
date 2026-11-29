"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Package, ChevronRight } from "@/lib/icons";
import { Product, Category } from "@/types";
import ProductCard from "@/components/product/ProductCard";
import FlashSales from "@/components/home/FlashSales";
import CategoryFilters, {
  applyFilters,
  DEFAULT_FILTERS,
  FilterState,
  SortKey,
} from "./CategoryFilters";

interface CategoryPageClientProps {
  category: Category;
  initialProducts: Product[];
}

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "pertinence", label: "Pertinence" },
  { value: "meilleures-ventes", label: "Meilleures ventes" },
  { value: "nouveautes", label: "Nouveautés" },
  { value: "prix-asc", label: "Prix croissant" },
  { value: "prix-desc", label: "Prix décroissant" },
];

export default function CategoryPageClient({
  category,
  initialProducts,
}: CategoryPageClientProps) {
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);

  const filtered = useMemo(
    () => applyFilters(initialProducts, filters),
    [initialProducts, filters]
  );

  const hasFlashSales = initialProducts.some((p) => p.isFlashSale);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-4 space-y-4">

        {/* Ventes flash de la catégorie */}
        {hasFlashSales && <FlashSales products={initialProducts} />}

        {/* Header compact */}
        <div className="bg-white rounded-xl border border-gray-100 px-4 py-3 space-y-3">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div>
              {/* Breadcrumb */}
              <nav
                className="flex items-center gap-1 text-xs text-gray-400 font-sans mb-1"
                aria-label="Fil d'Ariane"
              >
                <Link href="/" className="hover:text-brand-orange transition-colors">
                  Accueil
                </Link>
                <ChevronRight size={12} />
                <span className="text-gray-600 font-medium">{category.name}</span>
              </nav>

              <h1 className="font-display font-extrabold text-lg md:text-xl text-gray-900">
                {category.name}{" "}
                <span className="text-gray-400 font-sans font-normal text-sm">
                  ({filtered.length} résultat{filtered.length > 1 ? "s" : ""})
                </span>
              </h1>
            </div>

            {/* Tri */}
            <div className="flex items-center gap-2">
              <label htmlFor="sort" className="text-sm text-gray-500 font-sans whitespace-nowrap hidden sm:block">
                Trier par
              </label>
              <select
                id="sort"
                value={filters.sort}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, sort: e.target.value as SortKey }))
                }
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm font-sans bg-white focus:outline-none focus:ring-2 focus:ring-brand-orange w-full sm:w-auto"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Sous-catégories */}
          {category.children && category.children.length > 0 && (
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
              {category.children.map((child) => (
                <Link
                  key={child.id}
                  href={`/categories/${child.slug}`}
                  className="flex-shrink-0 px-3 py-1.5 rounded-full border border-gray-200 text-xs font-sans text-gray-600 hover:border-brand-orange hover:text-brand-orange transition-colors whitespace-nowrap"
                >
                  {child.name}
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Main content */}
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Filters — sidebar desktop, drawer mobile */}
          <CategoryFilters
            category={category}
            products={initialProducts}
            filters={filters}
            onChange={setFilters}
          />

          {/* Products grid */}
          <div className="flex-1 min-w-0">
            {filtered.length === 0 ? (
              /* Empty state */
              <div className="flex flex-col items-center justify-center py-20 gap-4 bg-white rounded-xl border border-gray-100">
                <Package size={56} className="text-gray-300" />
                <p className="font-display text-lg font-bold text-gray-400">
                  Aucun produit ne correspond a vos filtres
                </p>
                <p className="font-sans text-gray-400 text-sm">
                  Essayez de modifier ou reinitialiser vos filtres
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
                {filtered.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
