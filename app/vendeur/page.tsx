"use client";

import { useState, useEffect } from "react";
import { TrendingUp, Package, ShoppingBag, Star, Eye, Check } from "@/lib/icons";
import Link from "next/link";
import StatsCard from "@/components/vendor/StatsCard";
import { formatFCFA } from "@/lib/utils";
import { useAuthStore } from "@/store/auth";
import { vendorsApi } from "@/lib/api";

const ORDER_STATUS_LABELS: Record<string, { label: string; className: string }> = {
  PENDING_CASH: { label: "En attente", className: "bg-yellow-100 text-yellow-800" },
  CONFIRMED: { label: "Confirme", className: "bg-blue-100 text-blue-800" },
  PROCESSING: { label: "En preparation", className: "bg-purple-100 text-purple-700" },
  SHIPPED: { label: "Expedie", className: "bg-amber-100 text-amber-700" },
  DELIVERED: { label: "Livree", className: "bg-green-100 text-green-800" },
  CANCELLED: { label: "Annulee", className: "bg-red-100 text-red-700" },
};

const TODAY = new Date();
const DAY_NAMES = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const MONTH_NAMES = [
  "janvier", "fevrier", "mars", "avril", "mai", "juin",
  "juillet", "aout", "septembre", "octobre", "novembre", "decembre",
];

function formatDate(d: Date) {
  return `${DAY_NAMES[d.getDay()]} ${d.getDate()} ${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`;
}

interface VendorStats {
  gmv: number;
  revenue: number;
  commission: number;
  orders: number;
  products: number;
}

interface RecentOrder {
  id: string;
  customer: string;
  items: string[];
  total: number;
  status: string;
}

export default function VendeurDashboardPage() {
  const token = useAuthStore((s) => s.token);
  const [stats, setStats] = useState<VendorStats | null>(null);
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) { setLoading(false); return; }

    const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";

    vendorsApi
      .stats(token)
      .then((data) => setStats(data as VendorStats))
      .catch(() => {})
      .finally(() => setLoading(false));

    fetch(`${API}/vendors/me/orders?limit=5`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!json) return;
        const raw: { id: string; user?: { name?: string }; customer?: string; items?: { product?: { name?: string }; name?: string }[]; total: number; status: string }[] = json.data ?? [];
        setRecentOrders(
          raw.map((o) => ({
            id: o.id,
            customer: o.user?.name ?? o.customer ?? "Client",
            items: (o.items ?? []).map((i) => i.product?.name ?? i.name ?? ""),
            total: o.total,
            status: o.status,
          }))
        );
      })
      .catch(() => {});
  }, [token]);

  const gmv = stats?.gmv ?? 0;
  const revenue = stats?.revenue ?? 0;
  const commission = stats?.commission ?? 0;
  const totalOrders = stats?.orders ?? 0;
  const totalProducts = stats?.products ?? 0;

  return (
    <div className="px-4 md:px-6 py-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-display font-bold text-xl md:text-2xl text-gray-900">Tableau de bord</h1>
        <p className="text-sm text-gray-500 mt-0.5 capitalize">{formatDate(TODAY)}</p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4 mb-8">
        {loading ? (
          <>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
                <div className="h-7 bg-gray-200 rounded w-1/2" />
              </div>
            ))}
          </>
        ) : (
          <>
            <StatsCard
              title="Chiffre d'affaires"
              value={formatFCFA(gmv)}
              icon={TrendingUp}
              iconColor="text-brand-orange"
            />
            <StatsCard
              title="Commandes totales"
              value={String(totalOrders)}
              icon={ShoppingBag}
              iconColor="text-blue-600"
            />
            <StatsCard
              title="Produits actifs"
              value={String(totalProducts)}
              icon={Package}
              iconColor="text-brand-navy"
            />
            <StatsCard
              title="Commission"
              value={`${commission}%`}
              icon={Star}
              iconColor="text-yellow-500"
            />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Graphique 7 derniers jours */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <h2 className="font-display font-bold text-base text-gray-900 mb-4">
            Ventes — 7 derniers jours
          </h2>
          <div className="flex items-center justify-center h-40 text-sm text-gray-400 font-sans">
            Aucune donnee disponible
          </div>
        </div>

        {/* Encart revenus nets */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex flex-col gap-4">
          <h2 className="font-display font-bold text-base text-gray-900">Revenus nets</h2>

          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">GMV total</span>
              <span className="font-semibold">{formatFCFA(gmv)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Commission Le Super Prix</span>
              <span className="font-semibold text-red-500">-{commission}%</span>
            </div>
            <div className="h-px bg-gray-100" />
            <div className="flex justify-between text-sm">
              <span className="font-bold text-gray-900">Revenu net</span>
              <span className="font-bold text-brand-cash text-base font-display">
                {formatFCFA(revenue)}
              </span>
            </div>
          </div>

          <div className="mt-auto bg-brand-orange/5 rounded-lg p-3 text-xs text-gray-600">
            Versement sous 48h apres chaque livraison confirmee.
          </div>
        </div>
      </div>

      {/* Commandes recentes */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="font-display font-bold text-base text-gray-900">Commandes recentes</h2>
          <Link
            href="/vendeur/commandes"
            className="text-sm text-brand-orange font-semibold hover:underline"
          >
            Voir tout
          </Link>
        </div>

        {/* Desktop table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-500 uppercase tracking-wide border-b border-gray-100">
                <th className="px-5 py-3 font-medium">Commande</th>
                <th className="px-5 py-3 font-medium">Client</th>
                <th className="px-5 py-3 font-medium">Articles</th>
                <th className="px-5 py-3 font-medium">Total</th>
                <th className="px-5 py-3 font-medium">Statut</th>
                <th className="px-5 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {recentOrders.map((order) => {
                const status = ORDER_STATUS_LABELS[order.status] ?? {
                  label: order.status,
                  className: "bg-gray-100 text-gray-700",
                };
                return (
                  <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3.5 font-mono text-xs text-gray-700 font-semibold">
                      {order.id}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="font-medium text-gray-900">{order.customer}</span>
                    </td>
                    <td className="px-5 py-3.5 text-gray-600 max-w-[200px]">
                      <span className="truncate block">{order.items.join(", ")}</span>
                    </td>
                    <td className="px-5 py-3.5 font-display font-bold text-gray-900">
                      {formatFCFA(order.total)}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${status.className}`}
                      >
                        {status.label}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <Link
                        href="/vendeur/commandes"
                        aria-label={`Voir la commande ${order.id}`}
                        className="inline-flex items-center gap-1 text-xs text-brand-orange font-semibold hover:underline"
                      >
                        <Eye size={14} />
                        Voir
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="md:hidden divide-y divide-gray-100">
          {recentOrders.map((order) => {
            const status = ORDER_STATUS_LABELS[order.status] ?? {
              label: order.status,
              className: "bg-gray-100 text-gray-700",
            };
            return (
              <div key={order.id} className="px-4 py-3 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-gray-700">{order.id}</span>
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${status.className}`}
                  >
                    {status.label}
                  </span>
                </div>
                <p className="text-sm font-medium text-gray-900">{order.customer}</p>
                <p className="text-xs text-gray-500 truncate">{order.items.join(", ")}</p>
                <div className="flex items-center justify-between pt-1">
                  <span className="font-display font-bold text-brand-orange">
                    {formatFCFA(order.total)}
                  </span>
                  <Link
                    href="/vendeur/commandes"
                    className="text-xs text-brand-orange font-semibold hover:underline inline-flex items-center gap-1"
                  >
                    <Eye size={12} />
                    Voir
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {recentOrders.length === 0 && (
          <div className="px-5 py-10 text-center text-gray-400 text-sm">
            <Check size={32} className="mx-auto mb-2 text-gray-300" />
            Aucune commande pour le moment.
          </div>
        )}
      </div>
    </div>
  );
}
