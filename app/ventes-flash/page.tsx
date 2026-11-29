import FlashSalesClient from "./FlashSalesClient";
import type { Product } from "@/types";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Ventes Flash - Offres limitées | Le Super Prix",
  description:
    "Profitez des ventes flash Le Super Prix : jusqu'à -40% sur une sélection de produits. Offres limitées, payez cash à la livraison.",
};

export default async function VentesFlashPage() {
  const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";
  let flashProducts: Product[] = [];

  try {
    const res = await fetch(`${API}/products/flash-sales`, {
      cache: "no-store",
    });
    if (res.ok) {
      const json = await res.json();
      flashProducts = json.data ?? [];
    }
  } catch {
    // API indisponible — affiche un etat vide
  }

  return <FlashSalesClient products={flashProducts} />;
}
