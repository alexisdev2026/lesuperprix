import { Suspense } from "react";
import CategoryRow from "./CategoryRow";
import PromoBannerAsync from "./PromoBannerAsync";
import { PromoBannerSkeleton } from "@/components/ui/Skeleton";
import type { Category, Product } from "@/types";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";

interface Props {
  categories: Category[];
}

export default async function CategoryRowsAsync({ categories }: Props) {
  if (!categories.length) return null;

  const categoryProducts = await Promise.all(
    categories.map(async (cat) => {
      try {
        const res = await fetch(`${API}/products?category=${cat.slug}&limit=6`, { cache: "no-store" });
        if (!res.ok) return [] as Product[];
        const json = await res.json();
        return (json.data ?? json) as Product[];
      } catch {
        return [] as Product[];
      }
    })
  );

  const rows = categories
    .map((cat, i) => ({ cat, products: categoryProducts[i] ?? [] }))
    .filter(({ products }) => products.length > 0);

  if (!rows.length) return null;

  return (
    <div className="space-y-6">
      {rows.map(({ cat }, i) => (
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
            products={rows[i].products}
          />
        </div>
      ))}
    </div>
  );
}
