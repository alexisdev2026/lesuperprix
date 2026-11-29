"use client";

import { useState } from "react";
import {
  TrendingUp, ShoppingBag, Users, Store,
  ArrowUpRight, ArrowDownRight,
} from "@/lib/icons";
import { formatFCFA } from "@/lib/utils";
import { cn } from "@/lib/utils";

type Period = "7j" | "30j" | "90j";

const DATA: Record<Period, {
  gmv: number; gmvDelta: number;
  orders: number; ordersDelta: number;
  users: number; usersDelta: number;
  vendors: number; vendorsDelta: number;
  dailySales: { label: string; amount: number }[];
  topProducts: { name: string; sales: number; revenue: number }[];
  topVendors: { name: string; gmv: number; orders: number }[];
  topCategories: { name: string; pct: number }[];
}> = {
  "7j": {
    gmv: 8_450_000, gmvDelta: 12.3,
    orders: 214, ordersDelta: 8.5,
    users: 312, usersDelta: 22.1,
    vendors: 3, vendorsDelta: 0,
    dailySales: [
      { label: "Lun", amount: 980000 },
      { label: "Mar", amount: 1240000 },
      { label: "Mer", amount: 870000 },
      { label: "Jeu", amount: 1560000 },
      { label: "Ven", amount: 1890000 },
      { label: "Sam", amount: 1340000 },
      { label: "Dim", amount: 570000 },
    ],
    topProducts: [
      { name: "Casque JBL Tune 520BT", sales: 34, revenue: 969000 },
      { name: "Tecno Spark 20 Pro", sales: 21, revenue: 1869000 },
      { name: "Batterie Anker 20000", sales: 28, revenue: 518000 },
      { name: "Samsung Galaxy A15", sales: 14, revenue: 1470000 },
      { name: "Itel A70 128 Go", sales: 45, revenue: 2205000 },
    ],
    topVendors: [
      { name: "TechAbidjanPro", gmv: 3_200_000, orders: 87 },
      { name: "ElectroAbidjan", gmv: 2_100_000, orders: 54 },
      { name: "PhonesCIV", gmv: 1_850_000, orders: 46 },
    ],
    topCategories: [
      { name: "Téléphones", pct: 42 },
      { name: "Electronique", pct: 28 },
      { name: "Mode Femme", pct: 15 },
      { name: "Maison & Cuisine", pct: 9 },
      { name: "Autres", pct: 6 },
    ],
  },
  "30j": {
    gmv: 45_800_000, gmvDelta: 18.2,
    orders: 1247, ordersDelta: 22.1,
    users: 1840, usersDelta: 31.4,
    vendors: 5, vendorsDelta: 15.2,
    dailySales: [
      { label: "S1", amount: 9800000 },
      { label: "S2", amount: 11200000 },
      { label: "S3", amount: 13400000 },
      { label: "S4", amount: 11400000 },
    ],
    topProducts: [
      { name: "Tecno Spark 20 Pro", sales: 142, revenue: 12638000 },
      { name: "Samsung Galaxy A15", sales: 89, revenue: 9345000 },
      { name: "Itel A70 128 Go", sales: 234, revenue: 11466000 },
      { name: "Casque JBL Tune 520BT", sales: 112, revenue: 3192000 },
      { name: "Batterie Anker 20000", sales: 98, revenue: 1813000 },
    ],
    topVendors: [
      { name: "TechAbidjanPro", gmv: 18_500_000, orders: 412 },
      { name: "ElectroAbidjan", gmv: 12_300_000, orders: 287 },
      { name: "PhonesCIV", gmv: 9_200_000, orders: 234 },
      { name: "ModeCIV", gmv: 5_800_000, orders: 314 },
    ],
    topCategories: [
      { name: "Téléphones", pct: 38 },
      { name: "Electronique", pct: 24 },
      { name: "Mode Femme", pct: 18 },
      { name: "Mode Homme", pct: 12 },
      { name: "Autres", pct: 8 },
    ],
  },
  "90j": {
    gmv: 142_000_000, gmvDelta: 25.7,
    orders: 3891, ordersDelta: 19.3,
    users: 8420, usersDelta: 42.8,
    vendors: 12, vendorsDelta: 30,
    dailySales: [
      { label: "Janv", amount: 38000000 },
      { label: "Fév", amount: 44000000 },
      { label: "Mars", amount: 60000000 },
    ],
    topProducts: [
      { name: "Itel A70 128 Go", sales: 567, revenue: 27783000 },
      { name: "Tecno Spark 20 Pro", sales: 342, revenue: 30438000 },
      { name: "Samsung Galaxy A15", sales: 218, revenue: 22890000 },
      { name: "Casque JBL Tune 520BT", sales: 298, revenue: 8493000 },
      { name: "Batterie Anker 20000", sales: 213, revenue: 3940500 },
    ],
    topVendors: [
      { name: "TechAbidjanPro", gmv: 52_000_000, orders: 1204 },
      { name: "ElectroAbidjan", gmv: 35_000_000, orders: 812 },
      { name: "PhonesCIV", gmv: 28_000_000, orders: 654 },
      { name: "ModeCIV", gmv: 27_000_000, orders: 1221 },
    ],
    topCategories: [
      { name: "Téléphones", pct: 41 },
      { name: "Electronique", pct: 22 },
      { name: "Mode Femme", pct: 17 },
      { name: "Mode Homme", pct: 11 },
      { name: "Autres", pct: 9 },
    ],
  },
};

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

export default function AdminAnalytiquesPage() {
  const [period, setPeriod] = useState<Period>("30j");
  const d = DATA[period];

  const maxSale = Math.max(...d.dailySales.map((s) => s.amount));

  const KPIS = [
    {
      label: "GMV Total",
      value: formatFCFA(d.gmv),
      delta: d.gmvDelta,
      icon: TrendingUp,
      color: "bg-brand-orange/10 text-brand-orange",
    },
    {
      label: "Commandes",
      value: d.orders.toLocaleString("fr-CI"),
      delta: d.ordersDelta,
      icon: ShoppingBag,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Nouveaux clients",
      value: d.users.toLocaleString("fr-CI"),
      delta: d.usersDelta,
      icon: Users,
      color: "bg-green-50 text-green-600",
    },
    {
      label: "Nouveaux vendeurs",
      value: d.vendors.toString(),
      delta: d.vendorsDelta,
      icon: Store,
      color: "bg-purple-50 text-purple-600",
    },
  ];

  return (
    <div className="p-4 md:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-extrabold text-gray-900">Analytiques</h1>
          <p className="text-sm text-gray-500 font-sans mt-1">
            Performances de la plateforme Le Super Prix
          </p>
        </div>

        {/* Sélecteur période */}
        <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
          {(["7j", "30j", "90j"] as Period[]).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={cn(
                "px-4 py-1.5 rounded-lg text-sm font-semibold font-sans transition-colors",
                period === p ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
              )}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {KPIS.map(({ label, value, delta, icon: Icon, color }) => (
          <div key={label} className="bg-white border border-gray-100 rounded-2xl shadow-sm p-4">
            <div className="flex items-center justify-between mb-3">
              <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center", color)}>
                <Icon size={18} />
              </div>
              <Delta value={delta} />
            </div>
            <p className="font-display font-extrabold text-gray-900 text-lg leading-tight">{value}</p>
            <p className="text-xs text-gray-400 font-sans mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Graphique ventes */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5">
        <h2 className="font-display font-bold text-gray-900 mb-5">Volume des ventes</h2>
        <div className="flex items-end gap-2 h-40">
          {d.dailySales.map(({ label, amount }) => {
            const height = Math.round((amount / maxSale) * 100);
            return (
              <div key={label} className="flex-1 flex flex-col items-center gap-1 group">
                <div className="relative w-full">
                  <div
                    className="w-full bg-brand-orange/10 rounded-t-lg group-hover:bg-brand-orange/20 transition-colors relative overflow-visible"
                    style={{ height: `${(height / 100) * 140}px` }}
                  >
                    <div
                      className="absolute bottom-0 left-0 right-0 bg-brand-orange rounded-t-lg transition-all"
                      style={{ height: "100%" }}
                    />
                    <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[10px] text-gray-500 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                      {formatFCFA(amount)}
                    </span>
                  </div>
                </div>
                <span className="text-[10px] text-gray-400 font-sans">{label}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top produits */}
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5">
          <h2 className="font-display font-bold text-gray-900 mb-4">Top 5 produits</h2>
          <div className="space-y-3">
            {d.topProducts.map((p, i) => (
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
        </div>

        {/* Top catégories */}
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5">
          <h2 className="font-display font-bold text-gray-900 mb-4">Répartition par catégorie</h2>
          <div className="space-y-3">
            {d.topCategories.map(({ name, pct }, i) => (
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
        </div>

        {/* Top vendeurs */}
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5 lg:col-span-2">
          <h2 className="font-display font-bold text-gray-900 mb-4">Top vendeurs</h2>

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
                {d.topVendors.map((v, i) => (
                  <tr key={v.name}>
                    <td className="py-2.5 text-gray-400 font-bold">{i + 1}</td>
                    <td className="py-2.5 font-semibold text-gray-900">{v.name}</td>
                    <td className="py-2.5 text-right font-bold text-brand-orange font-display">{formatFCFA(v.gmv)}</td>
                    <td className="py-2.5 text-right text-gray-700">{v.orders}</td>
                    <td className="py-2.5 text-right text-gray-700">{formatFCFA(Math.round(v.gmv / v.orders))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Cards mobile */}
          <div className="md:hidden space-y-2">
            {d.topVendors.map((v, i) => (
              <div key={v.name} className="flex items-center gap-3 bg-gray-50 rounded-xl px-3 py-3">
                <span className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-500 flex-shrink-0">
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">{v.name}</p>
                  <p className="text-xs text-gray-400 font-sans">{v.orders} commandes</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-bold font-display text-brand-orange">{formatFCFA(v.gmv)}</p>
                  <p className="text-xs text-gray-400 font-sans">~{formatFCFA(Math.round(v.gmv / v.orders))}/cmd</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
