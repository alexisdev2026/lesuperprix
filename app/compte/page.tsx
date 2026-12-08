"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Package, Truck, Heart, MapPin } from "@/lib/icons";
import { useAuthStore } from "@/store/auth";
import { useWishlistStore } from "@/store/wishlist";
import { formatFCFA } from "@/lib/utils";
import { ordersApi } from "@/lib/api";

interface OrderItem { product?: { name?: string }; }
interface Order {
  id: string;
  createdAt?: string;
  items: OrderItem[];
  total: number;
  status: string;
}

const STATUS_LABELS: Record<string, { label: string; cls: string }> = {
  PENDING_CASH: { label: "En attente",    cls: "bg-gray-100 text-gray-600" },
  CONFIRMED:    { label: "Confirmée",     cls: "bg-blue-100 text-blue-700" },
  PROCESSING:   { label: "En préparation", cls: "bg-amber-100 text-amber-700" },
  SHIPPED:      { label: "En livraison",  cls: "bg-brand-navy/10 text-brand-navy" },
  DELIVERED:    { label: "Livrée",        cls: "bg-green-100 text-green-700" },
  CANCELLED:    { label: "Annulée",       cls: "bg-red-100 text-red-600" },
};

export default function ComptePage() {
  const { user, token } = useAuthStore();
  const wishlistCount   = useWishlistStore((s) => s.count());
  const prenom          = user?.name?.split(" ")[0] ?? "Client";

  const [orders, setOrders]   = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) { setLoading(false); return; }
    ordersApi.list(token)
      .then((res) => { setOrders((res as { data: Order[] }).data ?? []); })
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [token]);

  const inDelivery = orders.filter((o) => o.status === "SHIPPED").length;
  const recent     = orders.slice(0, 3);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="font-display text-2xl font-bold text-gray-900 mb-6">
        Bonjour, {prenom} 👋
      </h1>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { icon: Package, label: "Commandes",   value: loading ? "—" : String(orders.length), color: "text-brand-orange" },
          { icon: Truck,   label: "En livraison", value: loading ? "—" : String(inDelivery),   color: "text-brand-navy" },
          { icon: Heart,   label: "Favoris",      value: String(wishlistCount),                 color: "text-red-500" },
          { icon: MapPin,  label: "Adresses",     value: "—",                                   color: "text-brand-cash" },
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

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-14 bg-gray-50 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : recent.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-6">Aucune commande pour l'instant.</p>
        ) : (
          <div className="divide-y divide-gray-50">
            {recent.map((order) => {
              const s         = STATUS_LABELS[order.status] ?? { label: order.status, cls: "bg-gray-100 text-gray-600" };
              const itemNames = (order.items ?? []).map((i) => i.product?.name ?? "").filter(Boolean).join(", ");
              const dateStr   = order.createdAt
                ? new Date(order.createdAt).toLocaleDateString("fr-CI", { day: "2-digit", month: "long" })
                : "";
              return (
                <div key={order.id} className="py-3 flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-gray-900 text-sm">#{order.id}</p>
                    {itemNames && <p className="text-xs text-gray-500 truncate">{itemNames}</p>}
                    {dateStr && <p className="text-xs text-gray-400">{dateStr}</p>}
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0 sm:flex-row sm:items-center sm:gap-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium whitespace-nowrap ${s.cls}`}>{s.label}</span>
                    <span className="font-display text-sm font-bold text-gray-900 whitespace-nowrap">{formatFCFA(order.total)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
