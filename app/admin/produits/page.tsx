"use client";

import { useState, useEffect } from "react";
import { CheckCircle, XCircle, Clock } from "@/lib/icons";
import ModerationTable from "@/components/admin/ModerationTable";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { useToastStore } from "@/lib/toast";
import { formatFCFA } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth";
import { adminApi } from "@/lib/api";

type AdminProductStatus = "PENDING" | "APPROVED" | "REJECTED";

interface AdminProduct {
  id: string;
  name: string;
  vendor: string;
  category: string;
  price: number;
  createdAt: string;
  status: AdminProductStatus;
}

type Tab = "PENDING" | "APPROVED" | "REJECTED";

const TAB_CONFIG: { key: Tab; label: string; icon: React.ElementType }[] = [
  { key: "PENDING", label: "En attente", icon: Clock },
  { key: "APPROVED", label: "Approuves", icon: CheckCircle },
  { key: "REJECTED", label: "Rejetes", icon: XCircle },
];

const STATUS_BADGE: Record<AdminProductStatus, { label: string; className: string }> = {
  PENDING: { label: "En attente", className: "bg-amber-50 text-amber-700" },
  APPROVED: { label: "Approuve", className: "bg-green-50 text-green-700" },
  REJECTED: { label: "Rejete", className: "bg-red-50 text-red-700" },
};

export default function AdminProduitsPage() {
  const token = useAuthStore((s) => s.token);
  const { show } = useToastStore();
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>("PENDING");
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectTarget, setRejectTarget] = useState<AdminProduct | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  useEffect(() => {
    if (!token) return;
    adminApi
      .pendingProducts(token)
      .then((res) => setProducts((res as { data: AdminProduct[] }).data ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  const filtered = products.filter((p) => p.status === activeTab);
  const countByTab = (tab: Tab) => products.filter((p) => p.status === tab).length;

  const approve = async (product: AdminProduct) => {
    if (!token) return;
    try {
      await adminApi.updateProductStatus(token, product.id, "APPROVED");
      setProducts((prev) =>
        prev.map((p) =>
          p.id === product.id ? { ...p, status: "APPROVED" as AdminProductStatus } : p
        )
      );
      show("Produit approuve", "success");
    } catch {
      show("Erreur lors de l'approbation", "error");
    }
  };

  const openRejectModal = (product: AdminProduct) => {
    setRejectTarget(product);
    setRejectReason("");
    setRejectModalOpen(true);
  };

  const confirmReject = async () => {
    if (!rejectTarget || !token) return;
    try {
      await adminApi.updateProductStatus(token, rejectTarget.id, "REJECTED", rejectReason);
      setProducts((prev) =>
        prev.map((p) =>
          p.id === rejectTarget.id ? { ...p, status: "REJECTED" as AdminProductStatus } : p
        )
      );
      show("Produit rejete", "error");
    } catch {
      show("Erreur lors du rejet", "error");
    } finally {
      setRejectModalOpen(false);
      setRejectTarget(null);
      setRejectReason("");
    }
  };

  const columns = [
    {
      key: "name",
      label: "Produit",
      render: (_: unknown, row: AdminProduct) => (
        <span className="font-semibold text-gray-900 block truncate">{row.name}</span>
      ),
    },
    {
      key: "vendor",
      label: "Vendeur",
      render: (val: unknown) => {
        if (!val) return "—";
        if (typeof val === "string") return <span className="truncate block">{val}</span>;
        const obj = val as Record<string, unknown>;
        return <span className="truncate block">{String(obj.shopName ?? obj.name ?? obj.email ?? "—")}</span>;
      },
    },
    {
      key: "category",
      label: "Categorie",
      render: (val: unknown) => {
        if (!val) return "—";
        if (typeof val === "string") return <span className="truncate block">{val}</span>;
        const obj = val as Record<string, unknown>;
        return <span className="truncate block">{String(obj.name ?? "—")}</span>;
      },
    },
    {
      key: "price",
      label: "Prix",
      render: (val: unknown) => (
        <span className="font-display font-bold text-brand-orange">
          {formatFCFA(val as number)}
        </span>
      ),
    },
    {
      key: "createdAt",
      label: "Soumis le",
      render: (val: unknown) =>
        new Date(val as string).toLocaleDateString("fr-CI", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
    },
    {
      key: "status",
      label: "Statut",
      render: (val: unknown) => {
        const s = STATUS_BADGE[val as AdminProductStatus];
        return (
          <span className={cn("text-xs font-semibold px-2 py-1 rounded-full", s.className)}>
            {s.label}
          </span>
        );
      },
    },
  ];

  const actions = (row: AdminProduct) => {
    if (row.status !== "PENDING") return null;
    return (
      <>
        <Button
          size="sm"
          variant="ghost"
          className="bg-green-50 text-green-700 hover:bg-green-100 border border-green-200"
          onClick={() => approve(row)}
        >
          <CheckCircle size={14} />
          Approuver
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="bg-red-50 text-red-600 hover:bg-red-100 border border-red-200"
          onClick={() => openRejectModal(row)}
        >
          <XCircle size={14} />
          Rejeter
        </Button>
      </>
    );
  };

  if (loading)
    return (
      <div className="p-8 text-center text-gray-400">Chargement...</div>
    );

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div>
        <h1 className="text-xl md:text-2xl font-display font-extrabold text-gray-900">
          Moderation des produits
        </h1>
        <p className="text-sm text-gray-500 font-sans mt-1">
          Validez ou rejetez les produits soumis par les vendeurs.
        </p>
      </div>

      {/* Onglets */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
        {TAB_CONFIG.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={cn(
              "flex-1 flex items-center justify-center gap-1 px-1 sm:px-3 py-2 rounded-lg text-xs sm:text-sm font-medium font-sans whitespace-nowrap transition-colors",
              activeTab === key
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            )}
          >
            <Icon size={13} className="hidden sm:block flex-shrink-0" />
            {label}
            <span
              className={cn(
                "text-xs font-bold px-1 py-0.5 rounded-full flex-shrink-0",
                activeTab === key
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
      <ModerationTable<AdminProduct>
        items={filtered}
        columns={columns}
        actions={actions}
        emptyMessage="Aucun produit dans cette categorie"
      />

      {/* Modal de rejet */}
      <Modal
        isOpen={rejectModalOpen}
        onClose={() => setRejectModalOpen(false)}
        title="Rejeter ce produit"
        size="md"
      >
        {rejectTarget && (
          <div className="space-y-4">
            <div className="bg-red-50 border border-red-100 rounded-xl p-3">
              <p className="text-sm font-semibold text-red-800">{rejectTarget.name}</p>
              <p className="text-xs text-red-600 mt-0.5">Vendeur : {rejectTarget.vendor}</p>
            </div>

            <div>
              <label
                htmlFor="reject-reason"
                className="block text-sm font-semibold text-gray-700 font-sans mb-1.5"
              >
                Motif du rejet <span className="text-red-500">*</span>
              </label>
              <textarea
                id="reject-reason"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                rows={4}
                placeholder="Expliquez pourquoi ce produit est rejete (photos insuffisantes, description incorrecte, categorie erronee...)."
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm font-sans text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange resize-none"
              />
            </div>

            <div className="flex gap-3 justify-end pt-2">
              <Button
                variant="ghost"
                size="md"
                onClick={() => setRejectModalOpen(false)}
              >
                Annuler
              </Button>
              <Button
                variant="primary"
                size="md"
                className="bg-red-600 hover:bg-red-700"
                onClick={confirmReject}
                disabled={rejectReason.trim().length === 0}
              >
                <XCircle size={16} />
                Confirmer le rejet
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

type Column<T> = import("@/components/admin/ModerationTable").Column<T>;
