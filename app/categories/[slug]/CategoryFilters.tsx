"use client";

import { useState } from "react";
import Link from "next/link";
import { SlidersHorizontal, X, ChevronDown, ChevronUp, Search, Star } from "@/lib/icons";
import { Product, Category } from "@/types";
import { cn } from "@/lib/utils";

export type SortKey =
  | "pertinence"
  | "prix-asc"
  | "prix-desc"
  | "meilleures-ventes"
  | "nouveautes";

export interface FilterState {
  sort: SortKey;
  minPrice: number | "";
  maxPrice: number | "";
  brands: Set<string>;
  colors: Set<string>;
  minRating: number;
  minDiscount: number;
  promoOnly: boolean;
}

export const DEFAULT_FILTERS: FilterState = {
  sort: "pertinence",
  minPrice: "",
  maxPrice: "",
  brands: new Set(),
  colors: new Set(),
  minRating: 0,
  minDiscount: 0,
  promoOnly: false,
};

// Clé de spec produit considérée comme la couleur (insensible à la casse)
const COLOR_SPEC_KEYS = ["couleur", "color"];

export function getProductColor(product: Product): string | undefined {
  if (!product.specs) return undefined;
  for (const [key, value] of Object.entries(product.specs)) {
    if (COLOR_SPEC_KEYS.includes(key.trim().toLowerCase())) return value;
  }
  return undefined;
}

export function getDiscountPct(product: Product): number {
  if (!product.originalPrice || product.originalPrice <= product.price) return 0;
  return Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
}

export function applyFilters(products: Product[], filters: FilterState): Product[] {
  let result = [...products];

  if (filters.brands.size > 0) {
    result = result.filter((p) => filters.brands.has(p.brand));
  }
  if (filters.colors.size > 0) {
    result = result.filter((p) => {
      const color = getProductColor(p);
      return !!color && filters.colors.has(color);
    });
  }
  if (filters.minPrice !== "") {
    result = result.filter((p) => p.price >= (filters.minPrice as number));
  }
  if (filters.maxPrice !== "") {
    result = result.filter((p) => p.price <= (filters.maxPrice as number));
  }
  if (filters.minRating > 0) {
    result = result.filter((p) => p.avgRating >= filters.minRating);
  }
  if (filters.minDiscount > 0) {
    result = result.filter((p) => getDiscountPct(p) >= filters.minDiscount);
  }
  if (filters.promoOnly) {
    result = result.filter((p) => !!p.originalPrice && p.originalPrice > p.price);
  }

  switch (filters.sort) {
    case "prix-asc":
      result.sort((a, b) => a.price - b.price);
      break;
    case "prix-desc":
      result.sort((a, b) => b.price - a.price);
      break;
    case "meilleures-ventes":
      result.sort((a, b) => b.soldCount - a.soldCount);
      break;
    case "nouveautes":
      result.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      break;
    case "pertinence":
    default:
      break;
  }

  return result;
}

const RATING_OPTIONS = [4, 3, 2, 1];
const DISCOUNT_OPTIONS = [50, 40, 30, 20, 10];

// Couleurs courantes (FR) -> pastille hexadécimale
const COLOR_SWATCHES: Record<string, string> = {
  "noir": "#1a1a1a",
  "blanc": "#ffffff",
  "gris": "#9ca3af",
  "rouge": "#ef4444",
  "bleu": "#3b82f6",
  "vert": "#22c55e",
  "jaune": "#facc15",
  "orange": "#f97316",
  "rose": "#ec4899",
  "violet": "#a855f7",
  "marron": "#92400e",
  "beige": "#e7d8c9",
  "or": "#d4af37",
  "doré": "#d4af37",
  "argent": "#c0c0c0",
  "turquoise": "#06b6d4",
  "kaki": "#737a4f",
  "bordeaux": "#7f1d1d",
};

interface CategoryFiltersProps {
  category: Category;
  products: Product[];
  filters: FilterState;
  onChange: (filters: FilterState) => void;
}

export default function CategoryFilters({
  category,
  products,
  filters,
  onChange,
}: CategoryFiltersProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [brandSearch, setBrandSearch] = useState("");
  const [brandsExpanded, setBrandsExpanded] = useState(true);

  const availableBrands = Array.from(new Set(products.map((p) => p.brand))).sort();
  const filteredBrands = availableBrands.filter((b) =>
    b.toLowerCase().includes(brandSearch.trim().toLowerCase())
  );
  const availableColors = Array.from(
    new Set(products.map(getProductColor).filter((c): c is string => !!c))
  ).sort();

  const set = <K extends keyof FilterState>(key: K, value: FilterState[K]) =>
    onChange({ ...filters, [key]: value });

  const toggleBrand = (brand: string) => {
    const next = new Set(filters.brands);
    if (next.has(brand)) next.delete(brand);
    else next.add(brand);
    set("brands", next);
  };

  const toggleColor = (color: string) => {
    const next = new Set(filters.colors);
    if (next.has(color)) next.delete(color);
    else next.add(color);
    set("colors", next);
  };

  const reset = () => {
    onChange({ ...DEFAULT_FILTERS, brands: new Set(), colors: new Set() });
    setBrandSearch("");
  };

  const hasActiveFilters =
    filters.sort !== "pertinence" ||
    filters.minPrice !== "" ||
    filters.maxPrice !== "" ||
    filters.brands.size > 0 ||
    filters.colors.size > 0 ||
    filters.minRating > 0 ||
    filters.minDiscount > 0 ||
    filters.promoOnly;

  const activeCount =
    filters.brands.size +
    filters.colors.size +
    (filters.sort !== "pertinence" ? 1 : 0) +
    (filters.minPrice !== "" ? 1 : 0) +
    (filters.maxPrice !== "" ? 1 : 0) +
    (filters.minRating > 0 ? 1 : 0) +
    (filters.minDiscount > 0 ? 1 : 0) +
    (filters.promoOnly ? 1 : 0);

  const FilterPanel = (
    <div className="space-y-6">
      {/* Sous-catégories */}
      {category.children && category.children.length > 0 && (
        <div>
          <p className="text-sm font-semibold text-gray-700 font-display mb-2">
            Sous-catégories
          </p>
          <div className="flex flex-col gap-1">
            {category.children.map((child) => (
              <Link
                key={child.id}
                href={`/categories/${child.slug}`}
                className="text-sm text-gray-600 hover:text-brand-orange transition-colors py-1 font-sans"
              >
                {child.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Promotion */}
      <div>
        <label className="flex items-center gap-2 cursor-pointer text-sm font-sans text-gray-700 hover:text-brand-orange">
          <input
            type="checkbox"
            checked={filters.promoOnly}
            onChange={(e) => set("promoOnly", e.target.checked)}
            className="w-4 h-4 accent-brand-orange rounded"
          />
          Articles en promotion seulement
        </label>
      </div>

      {/* Price range */}
      <div>
        <p className="text-sm font-semibold text-gray-700 font-display mb-2">
          Prix (FCFA)
        </p>
        <div className="flex items-center gap-2">
          <input
            type="number"
            placeholder="Min"
            value={filters.minPrice}
            onChange={(e) =>
              set("minPrice", e.target.value === "" ? "" : Number(e.target.value))
            }
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-sans focus:outline-none focus:ring-2 focus:ring-brand-orange"
            aria-label="Prix minimum"
            min={0}
          />
          <span className="text-gray-400 text-sm font-sans shrink-0">—</span>
          <input
            type="number"
            placeholder="Max"
            value={filters.maxPrice}
            onChange={(e) =>
              set("maxPrice", e.target.value === "" ? "" : Number(e.target.value))
            }
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-sans focus:outline-none focus:ring-2 focus:ring-brand-orange"
            aria-label="Prix maximum"
            min={0}
          />
        </div>
      </div>

      {/* Remise */}
      <div>
        <p className="text-sm font-semibold text-gray-700 font-display mb-2">
          Remise
        </p>
        <div className="flex flex-col gap-1.5">
          {DISCOUNT_OPTIONS.map((d) => (
            <label
              key={d}
              className="flex items-center gap-2 cursor-pointer text-sm font-sans text-gray-700 hover:text-brand-orange"
            >
              <input
                type="radio"
                name="minDiscount"
                checked={filters.minDiscount === d}
                onChange={() => set("minDiscount", d)}
                className="w-4 h-4 accent-brand-orange"
              />
              <span className="text-red-500 font-bold">-{d}%</span>
              <span>&amp; plus</span>
            </label>
          ))}
          {filters.minDiscount > 0 && (
            <button
              onClick={() => set("minDiscount", 0)}
              className="text-xs text-brand-orange hover:underline text-left font-sans"
            >
              Effacer la remise
            </button>
          )}
        </div>
      </div>

      {/* Brands */}
      {availableBrands.length > 0 && (
        <div>
          <button
            onClick={() => setBrandsExpanded((v) => !v)}
            className="flex items-center justify-between w-full text-sm font-semibold text-gray-700 font-display mb-2"
            aria-label={brandsExpanded ? "Masquer les marques" : "Afficher les marques"}
          >
            <span>Marques</span>
            {brandsExpanded ? (
              <ChevronUp size={16} />
            ) : (
              <ChevronDown size={16} />
            )}
          </button>
          {brandsExpanded && (
            <div className="space-y-2">
              <div className="relative">
                <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-300" />
                <input
                  type="text"
                  placeholder="Rechercher une marque"
                  value={brandSearch}
                  onChange={(e) => setBrandSearch(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg pl-8 pr-3 py-1.5 text-sm font-sans focus:outline-none focus:ring-2 focus:ring-brand-orange"
                  aria-label="Rechercher une marque"
                />
              </div>
              <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto pr-1">
                {filteredBrands.length === 0 ? (
                  <p className="text-xs text-gray-400 font-sans py-1">
                    Aucune marque trouvée
                  </p>
                ) : (
                  filteredBrands.map((brand) => {
                    const count = products.filter((p) => p.brand === brand).length;
                    return (
                      <label
                        key={brand}
                        className="flex items-center gap-2 cursor-pointer text-sm font-sans text-gray-700 hover:text-brand-orange"
                      >
                        <input
                          type="checkbox"
                          checked={filters.brands.has(brand)}
                          onChange={() => toggleBrand(brand)}
                          className="w-4 h-4 accent-brand-orange rounded"
                        />
                        <span className="flex-1 truncate">{brand}</span>
                        <span className="text-gray-400 text-xs">({count})</span>
                      </label>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Couleur */}
      {availableColors.length > 0 && (
        <div>
          <p className="text-sm font-semibold text-gray-700 font-display mb-2">
            Couleur
          </p>
          <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto pr-1">
            {availableColors.map((color) => {
              const count = products.filter((p) => getProductColor(p) === color).length;
              const swatch = COLOR_SWATCHES[color.trim().toLowerCase()];
              return (
                <label
                  key={color}
                  className="flex items-center gap-2 cursor-pointer text-sm font-sans text-gray-700 hover:text-brand-orange"
                >
                  <input
                    type="checkbox"
                    checked={filters.colors.has(color)}
                    onChange={() => toggleColor(color)}
                    className="w-4 h-4 accent-brand-orange rounded"
                  />
                  {swatch && (
                    <span
                      className="w-3 h-3 rounded-full border border-gray-200 inline-block shrink-0"
                      style={{ backgroundColor: swatch }}
                    />
                  )}
                  <span className="flex-1 truncate">{color}</span>
                  <span className="text-gray-400 text-xs">({count})</span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Note client */}
      <div>
        <p className="text-sm font-semibold text-gray-700 font-display mb-2">
          Évaluation client
        </p>
        <div className="flex flex-col gap-1.5">
          {RATING_OPTIONS.map((r) => (
            <label
              key={r}
              className="flex items-center gap-2 cursor-pointer text-sm font-sans text-gray-700 hover:text-brand-orange"
            >
              <input
                type="radio"
                name="minRating"
                checked={filters.minRating === r}
                onChange={() => set("minRating", r)}
                className="w-4 h-4 accent-brand-orange"
              />
              <span className="flex items-center gap-0.5">
                {Array.from({ length: 5 }, (_, i) => (
                  <Star
                    key={i}
                    size={13}
                    className={cn(
                      i < r ? "fill-yellow-400 text-yellow-400" : "fill-gray-200 text-gray-200"
                    )}
                  />
                ))}
              </span>
              <span>&amp; plus</span>
            </label>
          ))}
          {filters.minRating > 0 && (
            <button
              onClick={() => set("minRating", 0)}
              className="text-xs text-brand-orange hover:underline text-left font-sans"
            >
              Effacer la note
            </button>
          )}
        </div>
      </div>

      {/* Reset */}
      {hasActiveFilters && (
        <button
          onClick={reset}
          className="w-full flex items-center justify-center gap-1.5 text-sm text-brand-navy border border-brand-navy rounded-lg px-4 py-2 hover:bg-brand-navy/8 transition-colors font-semibold font-sans"
          aria-label="Reinitialiser les filtres"
        >
          <X size={14} />
          Reinitialiser les filtres
        </button>
      )}
    </div>
  );

  return (
    <>
      {/* Mobile trigger */}
      <div className="lg:hidden mb-4">
        <button
          onClick={() => setDrawerOpen(true)}
          className="flex items-center gap-2 text-sm font-semibold font-sans text-gray-700 border border-gray-300 rounded-lg px-4 py-2 hover:bg-gray-50 transition-colors"
          aria-label="Ouvrir les filtres"
        >
          <SlidersHorizontal size={16} />
          Filtres
          {hasActiveFilters && (
            <span className="bg-brand-orange text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
              {activeCount}
            </span>
          )}
        </button>
      </div>

      {/* Mobile drawer overlay */}
      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="w-[min(80vw,288px)] bg-white h-full overflow-y-auto p-5 shadow-xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display font-bold text-lg text-gray-800">
                Filtres
              </h2>
              <button
                onClick={() => setDrawerOpen(false)}
                aria-label="Fermer le panneau filtres"
                className="text-gray-400 hover:text-gray-700 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            {FilterPanel}
            <button
              onClick={() => setDrawerOpen(false)}
              className="mt-6 w-full bg-brand-navy text-white py-3 rounded-lg font-semibold font-sans hover:bg-brand-forest transition-colors"
            >
              Voir les resultats
            </button>
          </div>
          <div
            className="flex-1 bg-black/50"
            onClick={() => setDrawerOpen(false)}
            aria-label="Fermer les filtres"
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === "Enter" && setDrawerOpen(false)}
          />
        </div>
      )}

      {/* Desktop sidebar */}
      <div className="hidden lg:block w-64 shrink-0">
        <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm sticky top-4 max-h-[calc(100vh-2rem)] overflow-y-auto">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-base text-gray-800">
              Filtres
            </h2>
            {hasActiveFilters && (
              <button
                onClick={reset}
                aria-label="Reinitialiser les filtres"
                className="text-brand-navy hover:text-brand-forest transition-colors"
              >
                <X size={16} />
              </button>
            )}
          </div>
          {FilterPanel}
        </div>
      </div>
    </>
  );
}
