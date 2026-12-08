"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { z } from "zod";
import { ShoppingBag } from "@/lib/icons";
import { formatFCFA } from "@/lib/utils";
import { ordersApi } from "@/lib/api";
import { useAuthStore } from "@/store/auth";
import type { OrderStatus } from "@/types";

interface OrderItem {
  product?: { name?: string };
}

interface Order {
  id: string;
  createdAt: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
}

const OrderSchema = z.object({
  id: z.string(),
  createdAt: z.string(),
  items: z.array(
    z.object({ product: z.object({ name: z.string().optional() }).optional() })
  ),
  total: z.number(),
  status: z.enum([
    "PENDING_CASH", "CONFIRMED", "PROCESSING", "SHIPPED",
    "DELIVERED", "CANCELLED", "RETURN_REQUESTED", "CASH_REFUNDED",
  ]),
});
const ListResponseSchema = z.object({ data: z.array(OrderSchema) });

const STATUS_LABELS: Record<OrderStatus, { label: string; cls: string }> = {
  PENDING_CASH:     { label: "En attente",      cls: "bg-gray-100 text-gray-600" },
  CONFIRMED:        { label: "Confirmée",        cls: "bg-blue-100 text-blue-700" },
  PROCESSING:       { label: "En préparation",   cls: "bg-amber-100 text-amber-700" },
  SHIPPED:          { label: "En livraison",     cls: "bg-brand-navy/10 text-brand-navy" },
  DELIVERED:        { label: "Livrée",           cls: "bg-green-100 text-green-700" },
  CANCELLED:        { label: "Annulée",          cls: "bg-red-100 text-red-600" },
  RETURN_REQUESTED: { label: "Retour demandé",   cls: "bg-orange-100 text-orange-700" },
  CASH_REFUNDED:    { label: "Remboursé",        cls: "bg-purple-100 text-purple-700" },
};

const FILTERS = [
  { key: "all",       label: "Toutes" },
  { key: "active",    label: "En cours" },
  { key: "delivered", label: "Livrées" },
  { key: "cancelled", label: "Annulées" },
] as const;

type FilterKey = (typeof FILTERS)[number]["key"];

export default function CommandesPage() {
  const { token } = useAuthStore();
  const [orders, setOrders]   = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter]   = useState<FilterKey>("all");

  useEffect(() => {
    if (!token) { setLoading(false); return; }
    ordersApi.list(token)
      .then((res) => {
        const parsed = ListResponseSchema.safeParse(res);
        setOrders(parsed.success ? parsed.data.data : []);
      })
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [token]);

  const filtered = orders.filter((o) => {
    if (filter === "active")
      return ["PENDING_CASH", "CONFIRMED", "PROCESSING", "SHIPPED"].includes(o.status);
    if (filter === "delivered") return o.status === "DELIVERED";
    if (filter === "cancelled") return o.status === "CANCELLED";
    return true;
  });

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="font-display text-xl md:text-2xl font-bold text-gray-900 mb-6">
        Mes commandes
      </h1>

      <div className="flex gap-2 mb-6 overflow-x-auto scrollbar-hide">
        {FILTERS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              filter === key
                ? "bg-brand-orange text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-100 h-24 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <ShoppingBag className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>Aucune commande dans cette catégorie</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => {
            const s = STATUS_LABELS[order.status] ?? {
              label: order.status,
              cls: "bg-gray-100 text-gray-600",
            };
            const dateStr = new Date(order.createdAt).toLocaleDateString("fr-CI", {
              day: "2-digit", month: "long", year: "numeric",
            });
            const itemNames = (order.items ?? [])
              .map((i) => i.product?.name ?? "")
              .filter(Boolean)
              .join(" - ");

            return (
              <div key={order.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-display font-bold text-gray-900 truncate">#{order.id}</p>
                    <p className="text-xs text-gray-400">{dateStr}</p>
                  </div>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium whitespace-nowrap shrink-0 ${s.cls}`}>
                    {s.label}
                  </span>
                </div>
                {itemNames && (
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">{itemNames}</p>
                )}
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-bold text-brand-orange whitespace-nowrap">
                    {formatFCFA(order.total)}
                  </span>
                  <Link
                    href={`/compte/commandes/${encodeURIComponent(order.id)}`}
                    className="text-sm text-brand-navy hover:underline font-medium min-h-[44px] flex items-center"
                  >
                    Voir le détail
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
