"use client";

import { useState, useEffect, useCallback } from "react";
import { SlidersHorizontal, X, ChevronDown, ChevronUp } from "lucide-react";
import { Product } from "@/types";

type SortKey =
  | "pertinence"
  | "prix-asc"
  | "prix-desc"
  | "meilleures-ventes"
  | "nouveautes";

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "pertinence", label: "Pertinence" },
  { value: "prix-asc", label: "Prix croissant" },
  { value: "prix-desc", label: "Prix decroissant" },
  { value: "meilleures-ventes", label: "Meilleures ventes" },
  { value: "nouveautes", label: "Nouveautes" },
];

interface CategoryFiltersProps {
  products: Product[];
  onFilter: (filtered: Product[]) => void;
}

function applyFilters(
  products: Product[],
  sort: SortKey,
  minPrice: number | "",
  maxPrice: number | "",
  brands: Set<string>
): Product[] {
  let result = [...products];

  if (brands.size > 0) {
    result = result.filter((p) => brands.has(p.brand));
  }
  if (minPrice !== "") {
    result = result.filter((p) => p.price >= (minPrice as number));
  }
  if (maxPrice !== "") {
    result = result.filter((p) => p.price <= (maxPrice as number));
  }

  switch (sort) {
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

export default function CategoryFilters({
  products,
  onFilter,
}: CategoryFiltersProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sort, setSort] = useState<SortKey>("pertinence");
  const [minPrice, setMinPrice] = useState<number | "">("");
  const [maxPrice, setMaxPrice] = useState<number | "">("");
  const [selectedBrands, setSelectedBrands] = useState<Set<string>>(new Set());
  const [brandsExpanded, setBrandsExpanded] = useState(true);

  const availableBrands = Array.from(new Set(products.map((p) => p.brand))).sort();

  const triggerFilter = useCallback(
    (
      s: SortKey,
      min: number | "",
      max: number | "",
      brands: Set<string>
    ) => {
      onFilter(applyFilters(products, s, min, max, brands));
    },
    [products, onFilter]
  );

  useEffect(() => {
    triggerFilter(sort, minPrice, maxPrice, selectedBrands);
  }, [sort, minPrice, maxPrice, selectedBrands, triggerFilter]);

  const reset = () => {
    setSort("pertinence");
    setMinPrice("");
    setMaxPrice("");
    setSelectedBrands(new Set());
  };

  const hasActiveFilters =
    sort !== "pertinence" ||
    minPrice !== "" ||
    maxPrice !== "" ||
    selectedBrands.size > 0;

  const toggleBrand = (brand: string) => {
    setSelectedBrands((prev) => {
      const next = new Set(prev);
      if (next.has(brand)) next.delete(brand);
      else next.add(brand);
      return next;
    });
  };

  const FilterPanel = (
    <div className="space-y-6">
      {/* Sort */}
      <div>
        <p className="text-sm font-semibold text-gray-700 font-display mb-2">
          Trier par
        </p>
        <div className="flex flex-col gap-1.5">
          {SORT_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setSort(opt.value)}
              className={`text-left text-sm px-3 py-2 rounded-lg transition-colors font-sans ${
                sort === opt.value
                  ? "bg-brand-orange text-white font-semibold"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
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
            value={minPrice}
            onChange={(e) =>
              setMinPrice(e.target.value === "" ? "" : Number(e.target.value))
            }
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-sans focus:outline-none focus:ring-2 focus:ring-brand-orange"
            aria-label="Prix minimum"
            min={0}
          />
          <span className="text-gray-400 text-sm font-sans shrink-0">—</span>
          <input
            type="number"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) =>
              setMaxPrice(e.target.value === "" ? "" : Number(e.target.value))
            }
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-sans focus:outline-none focus:ring-2 focus:ring-brand-orange"
            aria-label="Prix maximum"
            min={0}
          />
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
            <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto pr-1">
              {availableBrands.map((brand) => (
                <label
                  key={brand}
                  className="flex items-center gap-2 cursor-pointer text-sm font-sans text-gray-700 hover:text-brand-orange"
                >
                  <input
                    type="checkbox"
                    checked={selectedBrands.has(brand)}
                    onChange={() => toggleBrand(brand)}
                    className="w-4 h-4 accent-brand-orange rounded"
                  />
                  {brand}
                </label>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Reset */}
      {hasActiveFilters && (
        <button
          onClick={reset}
          className="w-full flex items-center justify-center gap-1.5 text-sm text-brand-orange border border-brand-orange rounded-lg px-4 py-2 hover:bg-orange-50 transition-colors font-semibold font-sans"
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
              {selectedBrands.size +
                (sort !== "pertinence" ? 1 : 0) +
                (minPrice !== "" ? 1 : 0) +
                (maxPrice !== "" ? 1 : 0)}
            </span>
          )}
        </button>
      </div>

      {/* Mobile drawer overlay */}
      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="flex-1 bg-black/50"
            onClick={() => setDrawerOpen(false)}
            aria-label="Fermer les filtres"
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === "Enter" && setDrawerOpen(false)}
          />
          <div className="w-72 bg-white h-full overflow-y-auto p-5 shadow-xl">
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
              className="mt-6 w-full bg-brand-orange text-white py-3 rounded-lg font-semibold font-sans hover:bg-orange-600 transition-colors"
            >
              Voir les resultats
            </button>
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <div className="hidden lg:block w-56 shrink-0">
        <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm sticky top-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-base text-gray-800">
              Filtres
            </h2>
            {hasActiveFilters && (
              <button
                onClick={reset}
                aria-label="Reinitialiser les filtres"
                className="text-brand-orange hover:text-orange-700 transition-colors"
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
