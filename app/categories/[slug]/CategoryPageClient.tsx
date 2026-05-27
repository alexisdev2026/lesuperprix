"use client";

import { useState, useCallback } from "react";
import { Package } from "lucide-react";
import { Product, Category } from "@/types";
import ProductCard from "@/components/product/ProductCard";
import CategoryFilters from "./CategoryFilters";

interface CategoryPageClientProps {
  category: Category;
  initialProducts: Product[];
}

export default function CategoryPageClient({
  category,
  initialProducts,
}: CategoryPageClientProps) {
  const [filtered, setFiltered] = useState<Product[]>(initialProducts);

  const handleFilter = useCallback((products: Product[]) => {
    setFiltered(products);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <section className="bg-gradient-to-r from-brand-navy to-blue-700 text-white">
        <div className="max-w-7xl mx-auto px-4 py-10 md:py-14">
          {/* Breadcrumb */}
          <nav
            className="text-sm font-sans text-blue-300 mb-4 flex items-center gap-2"
            aria-label="Fil d'Ariane"
          >
            <a href="/" className="hover:text-white transition-colors">
              Accueil
            </a>
            <span>/</span>
            <span className="text-white font-semibold">{category.name}</span>
          </nav>

          {/* Category hero content */}
          <div className="flex items-center gap-4">
            <span
              className="text-5xl md:text-6xl"
              role="img"
              aria-label={category.name}
            >
              {category.icon}
            </span>
            <div>
              <h1 className="font-display font-extrabold text-3xl md:text-4xl">
                {category.name}
              </h1>
              <p className="text-blue-200 font-sans text-sm mt-1">
                {initialProducts.length} produit
                {initialProducts.length > 1 ? "s" : ""} disponible
                {initialProducts.length > 1 ? "s" : ""}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex gap-6">
          {/* Filters — sidebar desktop, drawer mobile */}
          <CategoryFilters
            products={initialProducts}
            onFilter={handleFilter}
          />

          {/* Products grid */}
          <div className="flex-1 min-w-0">
            {/* Results count */}
            <p className="text-sm text-gray-500 font-sans mb-4">
              {filtered.length} produit{filtered.length > 1 ? "s" : ""}
              {filtered.length !== initialProducts.length && (
                <span className="text-gray-400">
                  {" "}
                  sur {initialProducts.length}
                </span>
              )}
            </p>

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
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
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
