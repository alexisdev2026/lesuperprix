import PromoBannerCarousel from "./PromoBannerCarousel";
import type { Banner } from "@/types";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";

export default async function PromoBannerAsync() {
  let banners: Banner[] = [];
  try {
    const res = await fetch(`${API}/banners?type=PROMO`, { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      const all = (json.data ?? json) as Banner[];
      banners = all.filter((b) => b.active !== false && b.type === "PROMO");
      banners.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    }
  } catch {}
  // Si l'API ne retourne rien, le carousel utilise ses fallbacks statiques
  return <PromoBannerCarousel banners={banners} />;
}
