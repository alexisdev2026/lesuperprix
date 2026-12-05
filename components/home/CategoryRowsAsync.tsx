import { Suspense } from "react";
import CategoryRow from "./CategoryRow";
import PromoBannerAsync from "./PromoBannerAsync";
import { PromoBannerSkeleton } from "@/components/ui/Skeleton";
import type { Category, Product } from "@/types";
import { PRODUCTS as MOCK_PRODUCTS } from "@/lib/mock-data";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";

interface Props {
  categories: Category[];
}

export default async function CategoryRowsAsync({ categories }: Props) {
  const categoryProducts = await Promise.all(
    categories.map(async (cat) => {
      try {
        const res = await fetch(`${API}/products?category=${cat.slug}&limit=6`, { cache: "no-store" });
        if (!res.ok) return MOCK_PRODUCTS.filter((p) => p.category.slug === cat.slug);
        const json = await res.json();
        const data = (json.data ?? json) as Product[];
        return data.length > 0 ? data : MOCK_PRODUCTS.filter((p) => p.category.slug === cat.slug);
      } catch {
        return MOCK_PRODUCTS.filter((p) => p.category.slug === cat.slug);
      }
    })
  );

  return (
    <div className="space-y-6">
      {categories.map((cat, i) => (
        <div key={cat.id}>
          {cat.slug === "maison-cuisine" && (
            <div className="mb-6">
              <Suspense fallback={<PromoBannerSkeleton />}>
                <PromoBannerAsync />
              </Suspense>
            </div>
          )}
          <CategoryRow
            name={cat.name}
            slug={cat.slug}
            icon={cat.icon}
            products={categoryProducts[i] ?? []}
          />
        </div>
      ))}
    </div>
  );
}
