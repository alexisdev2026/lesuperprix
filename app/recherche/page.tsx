"use client";

import { Suspense, useEffect, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal } from "@/lib/icons";
import ProductCard from "@/components/product/ProductCard";
import { ProductCardSkeleton } from "@/components/ui/Skeleton";
import type { Product } from "@/types";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";

const SORTS = [
  { value: "newest",     label: "Plus récents" },
  { value: "popular",    label: "Populaires" },
  { value: "price_asc",  label: "Prix croissant" },
  { value: "price_desc", label: "Prix décroissant" },
] as const;

type SortValue = (typeof SORTS)[number]["value"];

export default function RecherchePage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-gray-400">Chargement...</div>}>
      <RechercheInner />
    </Suspense>
  );
}

function RechercheInner() {
  const searchParams = useSearchParams();
  const q      = searchParams.get("q") ?? "";
  const marque = searchParams.get("marque") ?? "";

  const [products, setProducts]   = useState<Product[]>([]);
  const [total, setTotal]         = useState(0);
  const [loading, setLoading]     = useState(false);
  const [sort, setSort]           = useState<SortValue>("newest");
  const [page, setPage]           = useState(1);
  const [pages, setPages]         = useState(1);

  const fetchResults = useCallback(async (query: string, brand: string, s: SortValue, p: number) => {
    if (!query.trim() && !brand.trim()) return;
    setLoading(true);
    try {
      const params: Record<string, string> = { sort: s, page: String(p), limit: "20" };
      if (query.trim()) params.search = query;
      if (brand.trim()) params.brand  = brand;
      const qs = new URLSearchParams(params);
      const res = await fetch(`${API}/products?${qs}`);
      if (!res.ok) throw new Error();
      const json = await res.json();
      setProducts(json.data ?? []);
      setTotal(json.meta?.total ?? 0);
      setPages(json.meta?.pages ?? 1);
    } catch {
      setProducts([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setPage(1);
    fetchResults(q, marque, sort, 1);
  }, [q, marque, sort, fetchResults]);

  useEffect(() => {
    if (page > 1) fetchResults(q, marque, sort, page);
  }, [page, q, marque, sort, fetchResults]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="min-w-0">
          <h1 className="font-display text-base md:text-xl font-extrabold text-gray-900 flex items-center gap-2 flex-wrap">
            <Search size={18} className="text-brand-orange flex-shrink-0" />
            <span className="truncate">
              {marque
                ? <>Produits <span className="text-brand-orange">{marque}</span></>
                : q
                ? <>Résultats pour &laquo;&nbsp;<span className="text-brand-orange">{q}</span>&nbsp;&raquo;</>
                : "Recherche"}
            </span>
          </h1>
          {!loading && (q || marque) && (
            <p className="text-sm text-gray-500 mt-0.5 font-sans">
              {total} produit{total !== 1 ? "s" : ""} trouvé{total !== 1 ? "s" : ""}
            </p>
          )}
        </div>

        {/* Tri */}
        <div className="flex items-center gap-2 shrink-0">
          <SlidersHorizontal size={15} className="text-gray-400" />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortValue)}
            className="text-sm font-sans border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:border-brand-orange bg-white"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Grille */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {Array.from({ length: 10 }).map((_, i) => <ProductCardSkeleton key={i} />)}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20">
          <Search size={48} className="mx-auto mb-4 text-gray-200" />
          <p className="font-display text-lg font-bold text-gray-500">
            {q || marque ? "Aucun produit trouvé" : "Entrez un terme de recherche"}
          </p>
          {(q || marque) && (
            <p className="text-sm text-gray-400 mt-1 font-sans">
              Essayez avec d&apos;autres mots-clés ou parcourez les catégories
            </p>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {products.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>

          {/* Pagination */}
          {pages > 1 && (
            <div className="flex justify-center gap-2 mt-10">
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  onClick={() => setPage(n)}
                  className={`w-9 h-9 rounded-full text-sm font-semibold transition-colors ${
                    n === page
                      ? "bg-brand-orange text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
