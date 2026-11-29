"use client";

import { useState, useEffect, useMemo } from "react";
import { CheckCircle, ShieldOff, Eye } from "@/lib/icons";
import ModerationTable from "@/components/admin/ModerationTable";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { Vendor } from "@/types";
import { useToastStore } from "@/lib/toast";
import { useAuthStore } from "@/store/auth";
import { adminApi } from "@/lib/api";
import { formatFCFA } from "@/lib/utils";
import { cn } from "@/lib/utils";

type TabFilter = "ALL" | Vendor["status"];

const TAB_FILTERS: { key: TabFilter; label: string }[] = [
  { key: "ALL", label: "Tous" },
  { key: "PENDING", label: "En attente" },
  { key: "VALIDATED", label: "Valides" },
  { key: "SUSPENDED", label: "Suspendus" },
];

const STATUS_BADGE: Record<Vendor["status"], { label: string; className: string }> = {
  PENDING: { label: "En attente", className: "bg-amber-50 text-amber-700" },
  VALIDATED: { label: "Valide", className: "bg-green-50 text-green-700" },
  SUSPENDED: { label: "Suspendu", className: "bg-red-50 text-red-600" },
};

export default function AdminVendeursPage() {
  const { show } = useToastStore();
  const token = useAuthStore((s) => s.token);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [tabFilter, setTabFilter] = useState<TabFilter>("ALL");
  const [detailVendor, setDetailVendor] = useState<Vendor | null>(null);

  useEffect(() => {
    if (!token) { setLoading(false); return; }
    adminApi
      .getVendors(token)
      .then((res) => setVendors((res as { data: Vendor[] }).data ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  const filtered = useMemo(
    () => (tabFilter === "ALL" ? vendors : vendors.filter((v) => v.status === tabFilter)),
    [vendors, tabFilter]
  );

  const countByTab = (tab: TabFilter) =>
    tab === "ALL" ? vendors.length : vendors.filter((v) => v.status === tab).length;

  const validate = (vendor: Vendor) => {
    setVendors((prev) =>
      prev.map((v) => (v.id === vendor.id ? { ...v, status: "VALIDATED" as Vendor["status"] } : v))
    );
    show(`${vendor.shopName} valide`, "success");
  };

  const suspend = (vendor: Vendor) => {
    setVendors((prev) =>
      prev.map((v) => (v.id === vendor.id ? { ...v, status: "SUSPENDED" as Vendor["status"] } : v))
    );
    show(`${vendor.shopName} suspendu`, "error");
  };

  const columns = [
    {
      key: "shopName",
      label: "Boutique",
      render: (_: unknown, row: Vendor) => (
        <span className="font-semibold text-gray-900 block truncate">{row.shopName}</span>
      ),
    },
    { key: "email", label: "Email" },
    {
      key: "productCount",
      label: "Produits",
      render: (val: unknown) => (
        <span className="text-sm text-gray-700">{String(val)}</span>
      ),
    },
    {
      key: "totalRevenue",
      label: "GMV",
      render: (val: unknown) => (
        <span className="font-display font-bold text-brand-orange">
          {formatFCFA(val as number)}
        </span>
      ),
    },
    {
      key: "commission",
      label: "Commission",
      render: (val: unknown) => (
        <span className="text-sm text-gray-700">{String(val ?? "")}%</span>
      ),
    },
    {
      key: "status",
      label: "Statut",
      render: (val: unknown) => {
        const s = STATUS_BADGE[val as Vendor["status"]];
        return (
          <span className={cn("text-xs font-semibold px-2 py-1 rounded-full", s.className)}>
            {s.label}
          </span>
        );
      },
    },
  ];

  const actions = (row: Vendor) => (
    <>
      <Button
        size="sm"
        variant="ghost"
        className="bg-gray-50 text-gray-700 hover:bg-gray-100 border border-gray-200"
        onClick={() => setDetailVendor(row)}
        aria-label={`Voir details de ${row.shopName}`}
      >
        <Eye size={14} />
        Voir
      </Button>

      {row.status === "PENDING" && (
        <Button
          size="sm"
          variant="ghost"
          className="bg-green-50 text-green-700 hover:bg-green-100 border border-green-200"
          onClick={() => validate(row)}
          aria-label={`Valider ${row.shopName}`}
        >
          <CheckCircle size={14} />
          Valider
        </Button>
      )}

      {row.status !== "SUSPENDED" && (
        <Button
          size="sm"
          variant="ghost"
          className="bg-red-50 text-red-600 hover:bg-red-100 border border-red-200"
          onClick={() => suspend(row)}
          aria-label={`Suspendre ${row.shopName}`}
        >
          <ShieldOff size={14} />
          Suspendre
        </Button>
      )}
    </>
  );

  if (loading) {
    return <div className="p-8 text-center text-gray-400">Chargement...</div>;
  }

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-display font-extrabold text-gray-900">
          Gestion des vendeurs
        </h1>
        <p className="text-sm text-gray-500 font-sans mt-1">
          {vendors.length} vendeurs enregistres sur la plateforme.
        </p>
      </div>

      {/* Onglets */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 bg-gray-100 rounded-xl p-1">
        {TAB_FILTERS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setTabFilter(key)}
            className={cn(
              "flex items-center justify-center gap-1.5 px-2 py-2 rounded-lg text-xs sm:text-sm font-medium font-sans whitespace-nowrap transition-colors",
              tabFilter === key
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            )}
          >
            {label}
            <span
              className={cn(
                "text-xs font-bold px-1 py-0.5 rounded-full flex-shrink-0",
                tabFilter === key
                  ? "bg-brand-orange text-white"
                  : "bg-gray-200 text-gray-600"
              )}
            >
              {countByTab(key)}
            </span>
          </button>
        ))}
      </div>

      {/* Tableau */}
      <ModerationTable<Vendor>
        items={filtered}
        columns={columns}
        actions={actions}
        emptyMessage="Aucun vendeur dans cette categorie"
      />

      {/* Modal detail vendeur */}
      <Modal
        isOpen={!!detailVendor}
        onClose={() => setDetailVendor(null)}
        title="Detail vendeur"
        size="lg"
      >
        {detailVendor && (
          <div className="space-y-5">
            {/* En-tete */}
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-brand-orange/10 flex items-center justify-center flex-shrink-0">
                <span className="text-brand-orange font-display font-bold text-2xl">
                  {detailVendor.shopName.charAt(0)}
                </span>
              </div>
              <div>
                <p className="font-display font-bold text-gray-900 text-xl">
                  {detailVendor.shopName}
                </p>
                <span
                  className={cn(
                    "text-xs font-semibold px-2 py-0.5 rounded-full",
                    STATUS_BADGE[detailVendor.status].className
                  )}
                >
                  {STATUS_BADGE[detailVendor.status].label}
                </span>
              </div>
            </div>

            {/* Infos */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-sm font-sans">
                <p className="font-semibold text-gray-700 text-xs uppercase tracking-wide mb-2">
                  Coordonnees
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Email</span>
                  <span className="font-medium text-gray-800 truncate ml-2">{detailVendor.email}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Telephone</span>
                  <span className="font-medium text-gray-800">{detailVendor.phone}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Inscription</span>
                  <span className="font-medium text-gray-800">
                    {new Date(detailVendor.createdAt).toLocaleDateString("fr-CI", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-sm font-sans">
                <p className="font-semibold text-gray-700 text-xs uppercase tracking-wide mb-2">
                  Statistiques
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">GMV total</span>
                  <span className="font-bold text-brand-orange">{formatFCFA(detailVendor.totalRevenue)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Produits</span>
                  <span className="font-medium text-gray-800">{detailVendor.productCount}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Commission</span>
                  <span className="font-bold text-gray-800">{detailVendor.commission}%</span>
                </div>
              </div>
            </div>

            {/* Actions rapides */}
            <div className="flex gap-3 justify-end pt-2 border-t border-gray-100">
              {detailVendor.status === "PENDING" && (
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => {
                    validate(detailVendor);
                    setDetailVendor(null);
                  }}
                >
                  <CheckCircle size={16} />
                  Valider ce vendeur
                </Button>
              )}
              {detailVendor.status !== "SUSPENDED" && (
                <Button
                  variant="ghost"
                  size="md"
                  className="bg-red-50 text-red-600 hover:bg-red-100"
                  onClick={() => {
                    suspend(detailVendor);
                    setDetailVendor(null);
                  }}
                >
                  <ShieldOff size={16} />
                  Suspendre
                </Button>
              )}
              <Button variant="ghost" size="md" onClick={() => setDetailVendor(null)}>
                Fermer
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

// Local type alias
type Column<T> = import("@/components/admin/ModerationTable").Column<T>;
