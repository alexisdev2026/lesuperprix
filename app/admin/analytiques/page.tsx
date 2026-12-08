"use client";

import { useState, useEffect } from "react";
import {
  TrendingUp, ShoppingBag, Users, Store,
  ArrowUpRight, ArrowDownRight,
} from "@/lib/icons";
import { formatFCFA, cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth";
import { adminApi } from "@/lib/api";

interface AdminStats {
  gmv?: number;
  gmvGrowth?: number;
  orders?: number;
  ordersGrowth?: number;
  users?: number;
  usersGrowth?: number;
  vendors?: number;
  vendorsGrowth?: number;
  topVendors?: { shopName: string; gmv: number; orders: number }[];
  topProducts?: { name: string; sales: number; revenue: number }[];
  topCategories?: { name: string; pct: number }[];
}

const CATEGORY_COLORS = [
  "bg-brand-orange",
  "bg-blue-500",
  "bg-green-500",
  "bg-purple-500",
  "bg-gray-300",
];

function Delta({ value }: { value: number }) {
  const up = value >= 0;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 text-xs font-semibold",
        up ? "text-green-600" : "text-red-500"
      )}
    >
      {up ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
      {Math.abs(value)}%
    </span>
  );
}

function EmptyState({ label }: { label: string }) {
  return <p className="text-sm text-gray-400 font-sans py-6 text-center">{label}</p>;
}

export default function AdminAnalytiquesPage() {
  const token = useAuthStore((s) => s.token);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!token) { setLoading(false); return; }
    adminApi
      .stats(token)
      .then((data) => setStats(data as AdminStats))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [token]);

  const topVendors = stats?.topVendors ?? [];
  const topProducts = stats?.topProducts ?? [];
  const topCategories = stats?.topCategories ?? [];

  const KPIS = [
    {
      label: "GMV Total",
      value: formatFCFA(stats?.gmv ?? 0),
      delta: stats?.gmvGrowth ?? 0,
      icon: TrendingUp,
      color: "bg-brand-orange/10 text-brand-orange",
    },
    {
      label: "Commandes",
      value: (stats?.orders ?? 0).toLocaleString("fr-CI"),
      delta: stats?.ordersGrowth ?? 0,
      icon: ShoppingBag,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Clients",
      value: (stats?.users ?? 0).toLocaleString("fr-CI"),
      delta: stats?.usersGrowth ?? 0,
      icon: Users,
      color: "bg-green-50 text-green-600",
    },
    {
      label: "Vendeurs",
      value: (stats?.vendors ?? 0).toLocaleString("fr-CI"),
      delta: stats?.vendorsGrowth ?? 0,
      icon: Store,
      color: "bg-purple-50 text-purple-600",
    },
  ];

  return (
    <div className="p-4 md:p-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-display font-extrabold text-gray-900">Analytiques</h1>
        <p className="text-sm text-gray-500 font-sans mt-1">
          Performances de la plateforme Le Super Prix
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-100 text-red-600 text-sm font-sans rounded-xl px-4 py-3" role="alert">
          Impossible de charger les statistiques. Réessayez plus tard.
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {KPIS.map(({ label, value, delta, icon: Icon, color }) => (
          <div key={label} className="bg-white border border-gray-100 rounded-2xl shadow-sm p-4">
            {loading ? (
              <div className="animate-pulse space-y-3" aria-busy="true">
                <div className="w-9 h-9 rounded-xl bg-gray-100" />
                <div className="h-5 bg-gray-100 rounded w-2/3" />
                <div className="h-3 bg-gray-100 rounded w-1/2" />
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-3">
                  <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center", color)}>
                    <Icon size={18} />
                  </div>
                  <Delta value={delta} />
                </div>
                <p className="font-display font-extrabold text-gray-900 text-lg leading-tight">{value}</p>
                <p className="text-xs text-gray-400 font-sans mt-0.5">{label}</p>
              </>
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top produits */}
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5">
          <h2 className="font-display font-bold text-gray-900 mb-4">Top 5 produits</h2>
          {!loading && topProducts.length === 0 ? (
            <EmptyState label="Aucune vente enregistrée pour le moment." />
          ) : (
            <div className="space-y-3">
              {topProducts.slice(0, 5).map((p, i) => (
                <div key={p.name} className="flex items-center gap-3">
                  <span className="text-xs font-bold text-gray-400 w-4">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800 truncate">{p.name}</p>
                    <p className="text-xs text-gray-400 font-sans">{p.sales} ventes</p>
                  </div>
                  <span className="text-sm font-bold text-brand-orange font-display flex-shrink-0">
                    {formatFCFA(p.revenue)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top catégories */}
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5">
          <h2 className="font-display font-bold text-gray-900 mb-4">Répartition par catégorie</h2>
          {!loading && topCategories.length === 0 ? (
            <EmptyState label="Pas encore de données par catégorie." />
          ) : (
            <div className="space-y-3">
              {topCategories.slice(0, 5).map(({ name, pct }, i) => (
                <div key={name}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <div className={cn("w-2.5 h-2.5 rounded-full flex-shrink-0", CATEGORY_COLORS[i])} />
                      <span className="text-sm text-gray-700 font-sans">{name}</span>
                    </div>
                    <span className="text-sm font-bold text-gray-900">{pct}%</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={cn("h-full rounded-full", CATEGORY_COLORS[i])}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top vendeurs */}
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5 lg:col-span-2">
          <h2 className="font-display font-bold text-gray-900 mb-4">Top vendeurs</h2>

          {!loading && topVendors.length === 0 ? (
            <EmptyState label="Aucun vendeur n'a encore réalisé de vente." />
          ) : (
            <>
              {/* Table desktop */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-sm font-sans">
                  <thead>
                    <tr className="text-xs text-gray-400 border-b border-gray-100">
                      <th className="text-left pb-2 font-medium">#</th>
                      <th className="text-left pb-2 font-medium">Boutique</th>
                      <th className="text-right pb-2 font-medium">GMV</th>
                      <th className="text-right pb-2 font-medium">Commandes</th>
                      <th className="text-right pb-2 font-medium">Panier moyen</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {topVendors.map((v, i) => (
                      <tr key={v.shopName}>
                        <td className="py-2.5 text-gray-400 font-bold">{i + 1}</td>
                        <td className="py-2.5 font-semibold text-gray-900">{v.shopName}</td>
                        <td className="py-2.5 text-right font-bold text-brand-orange font-display">{formatFCFA(v.gmv)}</td>
                        <td className="py-2.5 text-right text-gray-700">{v.orders}</td>
                        <td className="py-2.5 text-right text-gray-700">
                          {v.orders > 0 ? formatFCFA(Math.round(v.gmv / v.orders)) : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Cards mobile */}
              <div className="md:hidden space-y-2">
                {topVendors.map((v, i) => (
                  <div key={v.shopName} className="flex items-center gap-3 bg-gray-50 rounded-xl px-3 py-3">
                    <span className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-500 flex-shrink-0">
                      {i + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">{v.shopName}</p>
                      <p className="text-xs text-gray-400 font-sans">{v.orders} commandes</p>
                    </div>
                    <p className="text-sm font-bold font-display text-brand-orange flex-shrink-0">
                      {formatFCFA(v.gmv)}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
