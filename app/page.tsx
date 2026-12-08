import { Suspense } from "react";
import HeroSection from "@/components/home/HeroSection";
import CategoryGrid from "@/components/home/CategoryGrid";
import FlashSalesAsync from "@/components/home/FlashSalesAsync";
import CategoryRowsAsync from "@/components/home/CategoryRowsAsync";
import NewsletterForm from "@/components/home/NewsletterForm";
import {
  FlashSalesSkeleton,
  CategoryRowSkeleton,
} from "@/components/ui/Skeleton";
import type { Banner, Category } from "@/types";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";

async function apiFetch<T>(path: string): Promise<T> {
  try {
    const res = await fetch(`${API}${path}`, { cache: "no-store" });
    if (!res.ok) return [] as unknown as T;
    const json = await res.json();
    return (json.data ?? json) as T;
  } catch {
    return [] as unknown as T;
  }
}

export default async function HomePage() {
  const [apiBanners, apiCategories] = await Promise.all([
    apiFetch<Banner[]>("/banners"),
    apiFetch<Category[]>("/categories"),
  ]);

  const banners    = apiBanners    as Banner[];
  const categories = apiCategories as Category[];

  const heroBanners = banners.filter(
    (b) => b.type === "HERO" || b.type === "PROMO"
  );

  return (
    <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-6 space-y-8">

      {/* 1 — Hero éditorial */}
      <HeroSection categories={categories} banners={heroBanners} />

      {/* 2 — Catégories */}
      <CategoryGrid categories={categories} />

      {/* 3 — Ventes Flash — skeleton pendant le chargement */}
      <Suspense fallback={<FlashSalesSkeleton />}>
        <FlashSalesAsync />
      </Suspense>

      {/* 4 — Produits par catégorie */}
      <Suspense
        fallback={
          <div className="space-y-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <CategoryRowSkeleton key={i} />
            ))}
          </div>
        }
      >
        <CategoryRowsAsync categories={categories} />
      </Suspense>

      {/* 5 — Newsletter */}
      <NewsletterForm />

    </div>
  );
}
