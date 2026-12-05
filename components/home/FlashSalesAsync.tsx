import FlashSales from "./FlashSales";
import type { Product } from "@/types";
import { PRODUCTS as MOCK_PRODUCTS } from "@/lib/mock-data";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";

export default async function FlashSalesAsync() {
  let products: Product[] = [];
  try {
    const res = await fetch(`${API}/products/flash-sales`, { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      products = (json.data ?? json) as Product[];
    }
  } catch {}
  if (products.length === 0) {
    products = MOCK_PRODUCTS.filter((p) => p.isFlashSale);
  }
  return <FlashSales products={products} />;
}
