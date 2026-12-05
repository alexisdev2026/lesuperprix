import { notFound } from "next/navigation";
import CategoryPageClient from "./CategoryPageClient";
import { CATEGORIES as MOCK_CATEGORIES, PRODUCTS as MOCK_PRODUCTS } from "@/lib/mock-data";

interface Props {
  params: { slug: string };
}

export const dynamic = "force-dynamic";

export default async function CategoryPage({ params }: Props) {
  const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";

  try {
    const [catRes, productsRes] = await Promise.all([
      fetch(`${API}/categories/${params.slug}`, { cache: "no-store" }),
      fetch(`${API}/products?category=${params.slug}&limit=40`, { cache: "no-store" }),
    ]);

    if (catRes.ok) {
      const category = await catRes.json();
      const products = productsRes?.ok ? (await productsRes.json()).data ?? [] : [];
      return <CategoryPageClient category={category} initialProducts={products} />;
    }
  } catch {}

  // Fallback mock data
  const mockCat = MOCK_CATEGORIES.find((c) => c.slug === params.slug);
  if (!mockCat) notFound();
  const mockProducts = MOCK_PRODUCTS.filter((p) => p.category.slug === params.slug);
  return <CategoryPageClient category={mockCat} initialProducts={mockProducts} />;
}
