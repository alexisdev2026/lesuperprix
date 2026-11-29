import { notFound } from "next/navigation";
import CategoryPageClient from "./CategoryPageClient";

interface Props {
  params: { slug: string };
}

export const dynamic = "force-dynamic";

export default async function CategoryPage({ params }: Props) {
  const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";

  let catRes: Response;
  let productsRes: Response | null = null;

  try {
    [catRes, productsRes] = await Promise.all([
      fetch(`${API}/categories/${params.slug}`, { cache: "no-store" }),
      fetch(`${API}/products?category=${params.slug}&limit=40`, { cache: "no-store" }),
    ]);
  } catch {
    notFound();
    return;
  }

  if (!catRes.ok) notFound();
  const category = await catRes.json();
  const products = productsRes?.ok ? (await productsRes.json()).data ?? [] : [];

  return <CategoryPageClient category={category} initialProducts={products} />;
}
