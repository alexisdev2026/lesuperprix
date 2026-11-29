import { notFound } from "next/navigation";
import ProductDetail from "./ProductDetail";

interface Props {
  params: { slug: string };
}

export const dynamic = "force-dynamic";

export default async function ProduitPage({ params }: Props) {
  const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";

  try {
    const productRes = await fetch(`${API}/products/${params.slug}`, { cache: "no-store" });
    if (!productRes.ok) notFound();
    const product = await productRes.json();

    const categorySlug = product.category?.slug ?? product.categorySlug ?? "";
    const similarRes = await fetch(
      `${API}/products?category=${categorySlug}&limit=5`,
      { cache: "no-store" }
    ).catch(() => null);

    const similar = similarRes?.ok
      ? ((await similarRes.json()).data ?? []).filter((p: { id: string }) => p.id !== product.id).slice(0, 4)
      : [];

    return <ProductDetail product={product} similar={similar} />;
  } catch {
    notFound();
  }
}
