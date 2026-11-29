"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { BarChart2, Package, Store, Users, AlertTriangle, TrendingUp } from "@/lib/icons";
import KpiCard from "@/components/admin/KpiCard";
import { formatFCFA } from "@/lib/utils";
import { useAuthStore } from "@/store/auth";
import { adminApi } from "@/lib/api";

interface AdminStats {
  gmv?: number;
  gmvGrowth?: number;
  orders?: number;
  ordersGrowth?: number;
  vendors?: number;
  vendorsGrowth?: number;
  users?: number;
  usersGrowth?: number;
  commissionRevenue?: number;
  pendingVendors?: number;
  topVendors?: { shopName: string; gmv: number; orders: number; commission: number }[];
  orderStatusCounts?: { label: string; count: number; color: string }[];
}

export default function AdminDashboardPage() {
  const token = useAuthStore((s) => s.token);
  const [stats, setStats] = useState<AdminStats | null>(null);

  useEffect(() => {
    if (!token) return;
    adminApi.stats(token).then((data) => setStats(data as AdminStats)).catch(() => {});
  }, [token]);

  const gmv = stats?.gmv ?? 0;
  const gmvGrowth = stats?.gmvGrowth ?? 0;
  const orders = stats?.orders ?? 0;
  const ordersGrowth = stats?.ordersGrowth ?? 0;
  const vendors = stats?.vendors ?? 0;
  const vendorsGrowth = stats?.vendorsGrowth ?? 0;
  const users = stats?.users ?? 0;
  const usersGrowth = stats?.usersGrowth ?? 0;
  const commissionRevenue = stats?.commissionRevenue ?? 0;
  const pendingVendorsCount = stats?.pendingVendors ?? 0;
  const topVendors = stats?.topVendors ?? [];
  const orderStatusCounts = stats?.orderStatusCounts ?? [];

  const maxOrderCount = orderStatusCounts.length > 0
    ? Math.max(...orderStatusCounts.map((s) => s.count))
    : 0;

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div>
        <h1 className="text-xl md:text-2xl font-display font-extrabold text-gray-900">
          Dashboard Admin
        </h1>
        <p className="text-sm text-gray-500 font-sans mt-1">
          Vue d&apos;ensemble de la plateforme Le Super Prix
        </p>
      </div>

      {/* Alerte vendeurs en attente */}
      {pendingVendorsCount > 0 && (
        <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
          <AlertTriangle size={18} className="text-amber-500 flex-shrink-0" />
          <p className="text-sm font-sans text-amber-800 flex-1">
            <strong>
              {pendingVendorsCount} vendeur{pendingVendorsCount > 1 ? "s" : ""}
            </strong>{" "}
            en attente de validation.{" "}
            <Link
              href="/admin/vendeurs"
              className="underline font-semibold hover:text-amber-900"
            >
              Valider maintenant
            </Link>
          </p>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <KpiCard
          title="GMV Total"
          value={formatFCFA(gmv)}
          growth={gmvGrowth}
          icon={TrendingUp}
          color="text-brand-orange"
        />
        <KpiCard
          title="Commandes"
          value={orders.toLocaleString("fr-CI")}
          growth={ordersGrowth}
          icon={Package}
          color="text-blue-600"
        />
        <KpiCard
          title="Vendeurs actifs"
          value={String(vendors)}
          growth={vendorsGrowth}
          icon={Store}
          color="text-purple-600"
        />
        <KpiCard
          title="Utilisateurs"
          value={users.toLocaleString("fr-CI")}
          growth={usersGrowth}
          icon={Users}
          color="text-green-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top vendeurs */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-display font-bold text-gray-900 text-base">
              Top 5 vendeurs
            </h2>
            <Link
              href="/admin/vendeurs"
              className="text-xs text-brand-orange font-sans font-semibold hover:underline"
            >
              Voir tous
            </Link>
          </div>
          {topVendors.length === 0 ? (
            <div className="px-5 py-8 text-center text-sm text-gray-400 font-sans">
              Aucune donnee disponible
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {topVendors.map((vendor, idx) => (
                <div key={vendor.shopName} className="flex items-center gap-3 px-5 py-3">
                  <span className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-500 flex-shrink-0">
                    {idx + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold font-sans text-gray-900 truncate">
                      {vendor.shopName}
                    </p>
                    <p className="text-xs text-gray-400 font-sans">
                      {vendor.orders} commandes
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-bold font-display text-gray-900">
                      {formatFCFA(vendor.gmv)}
                    </p>
                    <p className="text-xs text-green-600 font-sans">
                      {formatFCFA(vendor.commission)} comm.
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Commandes par statut */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="font-display font-bold text-gray-900 text-base">
              Commandes par statut
            </h2>
          </div>
          {orderStatusCounts.length === 0 ? (
            <div className="px-5 py-8 text-center text-sm text-gray-400 font-sans">
              Aucune donnee disponible
            </div>
          ) : (
            <div className="px-5 py-4 space-y-3">
              {orderStatusCounts.map((stat) => {
                const pct = maxOrderCount > 0 ? Math.round((stat.count / maxOrderCount) * 100) : 0;
                return (
                  <div key={stat.label}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-sans text-gray-600">{stat.label}</span>
                      <span className="text-xs font-bold font-sans text-gray-800">{stat.count}</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${stat.color}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Revenus commissions */}
      <div className="bg-brand-navy rounded-xl px-4 md:px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <BarChart2 size={24} className="text-brand-orange flex-shrink-0" />
          <div>
            <p className="text-white/60 text-xs font-sans">Revenus commissions ce mois</p>
            <p className="text-white font-display font-extrabold text-xl md:text-2xl mt-0.5">
              {formatFCFA(commissionRevenue)}
            </p>
          </div>
        </div>
        <Link
          href="/admin/analytiques"
          className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white text-sm font-semibold font-sans px-4 py-2.5 rounded-lg transition-colors min-h-[44px]"
        >
          <BarChart2 size={16} />
          Voir analytiques
        </Link>
      </div>
    </div>
  );
}
