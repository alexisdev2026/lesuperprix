import { notFound } from "next/navigation";
import { PRODUCTS } from "@/lib/mock-data";
import ProductDetail from "./ProductDetail";

interface Props {
  params: { slug: string };
}

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export default function ProduitPage({ params }: Props) {
  const product = PRODUCTS.find((p) => p.slug === params.slug);
  if (!product) notFound();

  const similar = PRODUCTS.filter(
    (p) => p.category === product.category && p.id !== product.id
  ).slice(0, 4);

  return <ProductDetail product={product} similar={similar} />;
}
