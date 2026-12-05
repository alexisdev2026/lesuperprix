import { notFound } from "next/navigation";
import ProductDetail from "./ProductDetail";
import { PRODUCTS as MOCK_PRODUCTS } from "@/lib/mock-data";

interface Props {
  params: { slug: string };
}

export const dynamic = "force-dynamic";

export default async function ProduitPage({ params }: Props) {
  const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";

  try {
    const productRes = await fetch(`${API}/products/${params.slug}`, { cache: "no-store" });

    if (!productRes.ok) {
      const mockProduct = MOCK_PRODUCTS.find((p) => p.slug === params.slug);
      if (!mockProduct) notFound();
      const mockSimilar = MOCK_PRODUCTS
        .filter((p) => p.category.slug === mockProduct.category.slug && p.id !== mockProduct.id)
        .slice(0, 4);
      return <ProductDetail product={mockProduct} similar={mockSimilar} />;
    }

    const product = await productRes.json();
    const categorySlug = product.category?.slug ?? product.categorySlug ?? "";
    const similarRes = await fetch(
      `${API}/products?category=${categorySlug}&limit=5`,
      { cache: "no-store" }
    ).catch(() => null);

    const similar = similarRes?.ok
      ? ((await similarRes.json()).data ?? []).filter((p: { id: string }) => p.id !== product.id).slice(0, 4)
      : MOCK_PRODUCTS.filter((p) => p.category.slug === categorySlug && p.id !== product.id).slice(0, 4);

    return <ProductDetail product={product} similar={similar} />;
  } catch {
    const mockProduct = MOCK_PRODUCTS.find((p) => p.slug === params.slug);
    if (!mockProduct) notFound();
    const mockSimilar = MOCK_PRODUCTS
      .filter((p) => p.category.slug === mockProduct.category.slug && p.id !== mockProduct.id)
      .slice(0, 4);
    return <ProductDetail product={mockProduct} similar={mockSimilar} />;
  }
}
