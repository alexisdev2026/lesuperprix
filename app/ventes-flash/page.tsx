import { PRODUCTS } from "@/lib/mock-data";
import FlashSalesClient from "./FlashSalesClient";

export const metadata = {
  title: "Ventes Flash — Offres limitées | Ofonanci CI",
  description:
    "Profitez des ventes flash Ofonanci : jusqu'à -40% sur une sélection de produits. Offres limitées, payez cash à la livraison.",
};

export default function VentesFlashPage() {
  const flashProducts = PRODUCTS.filter((p) => p.isFlashSale);

  return <FlashSalesClient products={flashProducts} />;
}
