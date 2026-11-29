"use client";

import Link from "next/link";
import { Package, Truck, Heart, MapPin } from "@/lib/icons";
import { useAuthStore } from "@/store/auth";
import { useWishlistStore } from "@/store/wishlist";
import { formatFCFA } from "@/lib/utils";

const MOCK_ORDERS = [
  { id: "OFO-001", date: "20 mai 2026", items: ["Tecno Spark 20 Pro", "Sac à Main Cuir"], total: 97500, status: "DELIVERED" as const },
  { id: "OFO-002", date: "25 mai 2026", items: ["Ventilateur de Table 40cm"], total: 18500, status: "SHIPPED" as const },
  { id: "OFO-003", date: "27 mai 2026", items: ["Itel A70 — 128 Go"], total: 50500, status: "CONFIRMED" as const },
];

const STATUS_LABELS: Record<string, { label: string; cls: string }> = {
  PENDING_CASH: { label: "En attente", cls: "bg-gray-100 text-gray-600" },
  CONFIRMED:    { label: "Confirmée", cls: "bg-blue-100 text-blue-700" },
  PROCESSING:   { label: "En préparation", cls: "bg-amber-100 text-amber-700" },
  SHIPPED:      { label: "En livraison", cls: "bg-brand-navy/10 text-brand-navy" },
  DELIVERED:    { label: "Livrée", cls: "bg-green-100 text-green-700" },
  CANCELLED:    { label: "Annulée", cls: "bg-red-100 text-red-600" },
};

export default function ComptePage() {
  const { user } = useAuthStore();
  const wishlistCount = useWishlistStore((s) => s.count());
  const prenom = user?.name?.split(" ")[0] ?? "Client";

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="font-display text-2xl font-bold text-gray-900 mb-6">
        Bonjour, {prenom} 👋
      </h1>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { icon: Package, label: "Commandes", value: "3", color: "text-brand-orange" },
          { icon: Truck, label: "En livraison", value: "1", color: "text-brand-navy" },
          { icon: Heart, label: "Favoris", value: String(wishlistCount), color: "text-red-500" },
          { icon: MapPin, label: "Adresses", value: "2", color: "text-brand-cash" },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex flex-col items-center gap-2">
            <Icon className={`w-6 h-6 ${color}`} />
            <span className="font-display text-2xl font-bold text-gray-900">{value}</span>
            <span className="text-xs text-gray-500">{label}</span>
          </div>
        ))}
      </div>

      {/* Dernières commandes */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 md:p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-base md:text-lg font-bold text-gray-900">Dernières commandes</h2>
          <Link href="/compte/commandes" className="text-sm text-brand-orange hover:underline min-h-[44px] flex items-center">
            Voir tout
          </Link>
        </div>

        <div className="divide-y divide-gray-50">
          {MOCK_ORDERS.map((order) => {
            const s = STATUS_LABELS[order.status];
            return (
              <div key={order.id} className="py-3 flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-gray-900 text-sm">#{order.id}</p>
                  <p className="text-xs text-gray-500 truncate">{order.items.join(", ")}</p>
                  <p className="text-xs text-gray-400">{order.date}</p>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0 sm:flex-row sm:items-center sm:gap-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium whitespace-nowrap ${s.cls}`}>{s.label}</span>
                  <span className="font-display text-sm font-bold text-gray-900 whitespace-nowrap">{formatFCFA(order.total)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
