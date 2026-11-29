"use client";

import { useState, useEffect, useMemo } from "react";
import { useAuthStore } from "@/store/auth";
import { formatFCFA, cn } from "@/lib/utils";
import OrderTable, { VendorOrder } from "@/components/vendor/OrderTable";

type Tab = "all" | "pending" | "inprogress" | "delivered";

const TABS: { key: Tab; label: string }[] = [
  { key: "all", label: "Toutes" },
  { key: "pending", label: "En attente" },
  { key: "inprogress", label: "En cours" },
  { key: "delivered", label: "Livrees" },
];

const PENDING_STATUSES = new Set(["PENDING_CASH"]);
const INPROGRESS_STATUSES = new Set(["CONFIRMED", "PROCESSING", "SHIPPED"]);
const DELIVERED_STATUSES = new Set(["DELIVERED"]);

function filterOrders(orders: VendorOrder[], tab: Tab): VendorOrder[] {
  switch (tab) {
    case "pending":
      return orders.filter((o) => PENDING_STATUSES.has(o.status));
    case "inprogress":
      return orders.filter((o) => INPROGRESS_STATUSES.has(o.status));
    case "delivered":
      return orders.filter((o) => DELIVERED_STATUSES.has(o.status));
    default:
      return orders;
  }
}


export default function CommandesVendeurPage() {
  const token = useAuthStore((s) => s.token);
  const [orders, setOrders] = useState<VendorOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>("all");

  useEffect(() => {
    if (!token) { setLoading(false); return; }
    const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";
    fetch(`${API}/vendors/me/orders`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!json) return;
        const raw: {
          id: string;
          createdAt?: string;
          date?: string;
          user?: { name?: string; phone?: string };
          customer?: string;
          phone?: string;
          items?: { product?: { name?: string }; name?: string }[];
          total: number;
          status: string;
          shippingAddress?: { full?: string; city?: string };
          address?: string;
        }[] = json.data ?? [];
        setOrders(
          raw.map((o) => ({
            id: o.id,
            date: o.createdAt ?? o.date ?? new Date().toISOString(),
            customer: o.user?.name ?? o.customer ?? "Client",
            phone: o.user?.phone ?? o.phone ?? "",
            items: (o.items ?? []).map((i) => i.product?.name ?? i.name ?? ""),
            total: o.total,
            status: o.status,
            address: o.shippingAddress?.full ?? o.shippingAddress?.city ?? o.address ?? "",
          }))
        );
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  const filteredOrders = useMemo(() => filterOrders(orders, activeTab), [orders, activeTab]);

  const handleStatusChange = (id: string, status: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status } : o))
    );
  };

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayOrders = orders.filter((o) => o.date.startsWith(todayStr));
  const todayTotal = todayOrders.reduce((acc, o) => acc + o.total, 0);
  const pendingCount = orders.filter((o) => PENDING_STATUSES.has(o.status)).length;
  const inProgressCount = orders.filter((o) => INPROGRESS_STATUSES.has(o.status)).length;

  if (loading) {
    return (
      <div className="px-4 md:px-6 py-6 max-w-6xl mx-auto">
        <div className="p-8 text-center text-gray-400">Chargement...</div>
      </div>
    );
  }

  return (
    <div className="px-4 md:px-6 py-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-display font-bold text-xl md:text-2xl text-gray-900">Commandes recues</h1>
        <p className="text-sm text-gray-500 mt-0.5">Gerez vos commandes et mettez a jour leur statut</p>
      </div>

      {/* Resume rapide */}
      <div className="grid grid-cols-3 gap-2 mb-6 bg-white rounded-xl border border-gray-100 shadow-sm px-3 py-3 text-sm md:flex md:flex-wrap md:items-center md:gap-x-5 md:gap-y-2 md:px-4">
        <span className="text-gray-500 text-center md:text-left text-xs md:text-sm">
          <strong className="block md:inline text-yellow-700">{pendingCount}</strong>
          <span className="block md:hidden text-xs text-gray-400">en attente</span>
          <span className="hidden md:inline"> en attente</span>
        </span>
        <span className="text-gray-500 text-center md:text-left text-xs md:text-sm">
          <strong className="block md:inline text-blue-700">{inProgressCount}</strong>
          <span className="block md:hidden text-xs text-gray-400">en cours</span>
          <span className="hidden md:inline"> en cours</span>
        </span>
        <span className="text-gray-500 text-center md:text-left text-xs md:text-sm">
          <strong className="block md:inline font-display text-brand-orange">{formatFCFA(todayTotal)}</strong>
          <span className="block md:hidden text-xs text-gray-400">aujourd&apos;hui</span>
          <span className="hidden md:inline text-gray-500"> aujourd&apos;hui</span>
        </span>
      </div>

      {/* Onglets */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-5 overflow-x-auto">
        {TABS.map(({ key, label }) => {
          const count =
            key === "all"
              ? orders.length
              : key === "pending"
              ? pendingCount
              : key === "inprogress"
              ? inProgressCount
              : orders.filter((o) => DELIVERED_STATUSES.has(o.status)).length;

          return (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={cn(
                "flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors",
                activeTab === key
                  ? "bg-white text-brand-orange shadow-sm font-semibold"
                  : "text-gray-500 hover:text-gray-800"
              )}
            >
              {label}
              <span
                className={cn(
                  "inline-flex items-center justify-center min-w-[20px] h-5 px-1 rounded-full text-xs font-bold",
                  activeTab === key
                    ? "bg-brand-orange/10 text-brand-orange"
                    : "bg-gray-200 text-gray-600"
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tableau / Cards */}
      <OrderTable
        orders={filteredOrders}
        onStatusChange={handleStatusChange}
      />
    </div>
  );
}
