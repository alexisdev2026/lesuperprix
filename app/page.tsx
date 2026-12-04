import HeroSection from "@/components/home/HeroSection";
import FlashSales from "@/components/home/FlashSales";
import CategoryGrid from "@/components/home/CategoryGrid";
import CategoryRow from "@/components/home/CategoryRow";
import CashBanner from "@/components/home/CashBanner";
import PromoBanner from "@/components/home/PromoBanner";
import TrustBar from "@/components/home/TrustBar";
import NewsletterForm from "@/components/home/NewsletterForm";
import type { Banner, Category, Product } from "@/types";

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
  const [banners, categories, flashProducts] = await Promise.all([
    apiFetch<Banner[]>("/banners"),
    apiFetch<Category[]>("/categories"),
    apiFetch<Product[]>("/products/flash-sales"),
  ]);

  const categoryProducts = await Promise.all(
    categories.map((cat) =>
      apiFetch<Product[]>(`/products?category=${cat.slug}&limit=6`)
    )
  );

  const heroBanners = (banners as Banner[]).filter(
    (b) => b.type === "HERO" || b.type === "PROMO"
  );

  return (
    <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-6 space-y-8">

      {/* 1 — Hero éditorial */}
      <HeroSection categories={categories} banners={heroBanners} />

      {/* 2 — Catégories */}
      <CategoryGrid categories={categories} />

      {/* 3 — Ventes Flash / Meilleures ventes */}
      <FlashSales products={flashProducts} />

      {/* 4 — Produits par catégorie */}
      <div className="space-y-6">
        {categories.map((cat, i) => (
          <CategoryRow
            key={cat.id}
            name={cat.name}
            slug={cat.slug}
            icon={cat.icon}
            products={categoryProducts[i] ?? []}
          />
        ))}
      </div>

      {/* 5 — Cash banner + trust */}
      <CashBanner />

      {/* 6 — Promo banner */}
      <PromoBanner />

      {/* 7 — Trust bar */}
      <TrustBar />

      {/* 8 — Newsletter */}
      <NewsletterForm />

    </div>
  );
}
