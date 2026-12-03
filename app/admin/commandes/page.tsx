"use client";

import { useState, useEffect, useCallback } from "react";
import { ShoppingBag, ChevronLeft, ChevronRight } from "@/lib/icons";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { useToastStore } from "@/lib/toast";
import { useAuthStore } from "@/store/auth";
import { adminApi } from "@/lib/api";
import { formatFCFA } from "@/lib/utils";
import { cn } from "@/lib/utils";

type OrderStatus =
  | "PENDING_CASH"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

interface AdminOrder {
  id: string;
  createdAt: string;
  user: { name: string; email: string };
  address: { commune: string; quartier: string };
  total: number;
  status: OrderStatus;
  paymentMethod: string;
  items: { product: { name: string }; quantity: number; unitPrice: number }[];
}

interface Meta {
  total: number;
  page: number;
  pages: number;
  limit: number;
}

const STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; bg: string; text: string }
> = {
  PENDING_CASH: { label: "En attente", bg: "bg-gray-100", text: "text-gray-600" },
  CONFIRMED:    { label: "Confirmee",  bg: "bg-blue-50",  text: "text-blue-700" },
  PROCESSING:   { label: "En cours",   bg: "bg-amber-50",text: "text-amber-700" },
  SHIPPED:      { label: "Expediee",   bg: "bg-[#E8F0FE]",text: "text-brand-navy" },
  DELIVERED:    { label: "Livree",     bg: "bg-green-50", text: "text-green-700" },
  CANCELLED:    { label: "Annulee",    bg: "bg-red-50",   text: "text-red-600" },
};

const MUTABLE_STATUSES: OrderStatus[] = [
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

const STATUS_FILTERS: { key: OrderStatus | "ALL"; label: string }[] = [
  { key: "ALL",          label: "Toutes" },
  { key: "PENDING_CASH", label: "En attente" },
  { key: "CONFIRMED",    label: "Confirmees" },
  { key: "PROCESSING",   label: "En cours" },
  { key: "SHIPPED",      label: "Expediees" },
  { key: "DELIVERED",    label: "Livrees" },
  { key: "CANCELLED",    label: "Annulees" },
];

function StatusBadge({ status }: { status: OrderStatus }) {
  const cfg = STATUS_CONFIG[status] ?? { label: status, bg: "bg-gray-100", text: "text-gray-600" };
  return (
    <span className={cn("text-xs font-semibold px-2 py-1 rounded-full", cfg.bg, cfg.text)}>
      {cfg.label}
    </span>
  );
}

function SkeletonRow() {
  return (
    <tr className="animate-pulse">
      {Array.from({ length: 7 }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <div className="h-4 bg-gray-200 rounded w-full" />
        </td>
      ))}
    </tr>
  );
}

export default function AdminCommandesPage() {
  const token = useAuthStore((s) => s.token);
  const { show } = useToastStore();

  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [meta, setMeta] = useState<Meta>({ total: 0, page: 1, pages: 1, limit: 20 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<OrderStatus | "ALL">("ALL");
  const [page, setPage] = useState(1);

  const [detailOrder, setDetailOrder] = useState<AdminOrder | null>(null);
  const [statusModal, setStatusModal] = useState<AdminOrder | null>(null);
  const [newStatus, setNewStatus] = useState<OrderStatus>("CONFIRMED");
  const [changingStatus, setChangingStatus] = useState(false);

  const fetchOrders = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const statusParam = statusFilter !== "ALL" ? `&status=${statusFilter}` : "";
      const res = await adminApi.getOrders(token, page, 20, statusParam);
      const typed = res as { data: AdminOrder[]; meta: Meta };
      setOrders(typed.data ?? []);
      setMeta(typed.meta ?? { total: 0, page: 1, pages: 1, limit: 20 });
    } catch (e) {
      setError((e as Error).message ?? "Erreur de chargement");
    } finally {
      setLoading(false);
    }
  }, [token, page, statusFilter]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  useEffect(() => {
    setPage(1);
  }, [statusFilter]);

  const openStatusModal = (order: AdminOrder) => {
    setStatusModal(order);
    setNewStatus(order.status === "PENDING_CASH" ? "CONFIRMED" : order.status);
  };

  const handleStatusChange = async () => {
    if (!statusModal || !token) return;
    setChangingStatus(true);
    try {
      await adminApi.updateOrderStatus(token, statusModal.id, newStatus);
      show("Statut mis a jour", "success");
      setStatusModal(null);
      await fetchOrders();
    } catch (e) {
      show((e as Error).message ?? "Erreur", "error");
    } finally {
      setChangingStatus(false);
    }
  };

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString("fr-CI", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  return (
    <div className="p-4 md:p-8 space-y-6">
      {/* En-tete */}
      <div>
        <h1 className="text-2xl font-display font-extrabold text-gray-900">
          Commandes
        </h1>
        <p className="text-sm text-gray-500 font-sans mt-1">
          {meta.total} commande{meta.total > 1 ? "s" : ""} au total — paiement uniquement en cash à la livraison.
        </p>
      </div>

      {/* Filtres statut */}
      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setStatusFilter(key)}
            className={cn(
              "px-3 py-1.5 rounded-full text-xs font-semibold font-sans transition-colors",
              statusFilter === key
                ? "bg-brand-navy text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Erreur */}
      {error && (
        <div className="bg-white rounded-xl border border-gray-100 px-6 py-10 text-center">
          <p className="text-sm font-sans text-red-600">{error}</p>
          <Button variant="ghost" size="sm" className="mt-3" onClick={fetchOrders}>
            Reessayer
          </Button>
        </div>
      )}

      {!error && (
        <>
          {/* Skeleton loading */}
          {loading && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm font-sans">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50">
                      {["ID", "Client", "Commune", "Total", "Statut", "Date", "Actions"].map((h) => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} />)}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Empty */}
          {!loading && orders.length === 0 && (
            <div className="bg-white rounded-xl border border-gray-100 px-6 py-14 text-center">
              <ShoppingBag size={36} className="mx-auto text-gray-300 mb-3" />
              <p className="text-sm text-gray-400 font-sans">
                Aucune commande {statusFilter !== "ALL" ? "dans ce statut" : ""}
              </p>
            </div>
          )}

          {/* Table desktop */}
          {!loading && orders.length > 0 && (
            <div className="hidden md:block bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm font-sans">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50">
                      {["ID", "Client", "Commune", "Total", "Statut", "Date", "Actions"].map((h) => (
                        <th
                          key={h}
                          className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {orders.map((order) => (
                      <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3">
                          <code className="text-xs bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded font-mono">
                            #{order.id.slice(0, 8).toUpperCase()}
                          </code>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-gray-900 truncate max-w-[120px]">{order.user?.name ?? "—"}</p>
                          <p className="text-xs text-gray-400 truncate max-w-[120px]">{order.user?.email ?? ""}</p>
                        </td>
                        <td className="px-4 py-3 text-gray-700 whitespace-nowrap">{order.address?.commune ?? "—"}</td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className="font-display font-bold text-brand-orange">{formatFCFA(order.total)}</span>
                          <p className="text-xs text-gray-400 font-sans">Cash</p>
                        </td>
                        <td className="px-4 py-3"><StatusBadge status={order.status} /></td>
                        <td className="px-4 py-3 text-gray-500 whitespace-nowrap text-xs">{formatDate(order.createdAt)}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Button size="sm" variant="ghost" className="bg-gray-50 border border-gray-200 text-gray-700 hover:bg-gray-100" onClick={() => setDetailOrder(order)} aria-label={`Voir commande ${order.id.slice(0, 8)}`}>Voir</Button>
                            <Button size="sm" variant="ghost" className="bg-blue-50 border border-blue-200 text-blue-700 hover:bg-blue-100" onClick={() => openStatusModal(order)} aria-label={`Changer statut commande ${order.id.slice(0, 8)}`}>Statut</Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {meta.pages > 1 && (
                <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between bg-gray-50">
                  <p className="text-xs text-gray-500 font-sans">
                    Page {meta.page} sur {meta.pages} — {meta.total} commande{meta.total > 1 ? "s" : ""}
                  </p>
                  <div className="flex gap-2">
                    <Button size="sm" variant="ghost" className="border border-gray-200" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} aria-label="Page precedente"><ChevronLeft size={14} /></Button>
                    <Button size="sm" variant="ghost" className="border border-gray-200" disabled={page >= meta.pages} onClick={() => setPage((p) => Math.min(meta.pages, p + 1))} aria-label="Page suivante"><ChevronRight size={14} /></Button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Cards mobile */}
          {!loading && orders.length > 0 && (
            <div className="md:hidden space-y-3">
              {orders.map((order) => (
                <div key={order.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 space-y-3">
                  {/* Header card */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-gray-900 truncate">{order.user?.name ?? "—"}</p>
                      <code className="text-xs text-gray-400 font-mono">#{order.id.slice(0, 8).toUpperCase()}</code>
                    </div>
                    <StatusBadge status={order.status} />
                  </div>

                  {/* Infos */}
                  <div className="grid grid-cols-2 gap-2 text-xs font-sans">
                    <div>
                      <span className="text-gray-400 uppercase tracking-wide text-[10px] font-semibold">Commune</span>
                      <p className="text-gray-700 font-medium mt-0.5">{order.address?.commune ?? "—"}</p>
                    </div>
                    <div>
                      <span className="text-gray-400 uppercase tracking-wide text-[10px] font-semibold">Date</span>
                      <p className="text-gray-700 font-medium mt-0.5">{formatDate(order.createdAt)}</p>
                    </div>
                  </div>

                  {/* Total */}
                  <div className="bg-[#E8F5E9] rounded-lg px-3 py-2 flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#1B5E20]">Total cash</span>
                    <span className="font-display font-bold text-[#1B5E20]">{formatFCFA(order.total)}</span>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 pt-1 border-t border-gray-50">
                    <Button size="sm" variant="ghost" className="flex-1 bg-gray-50 border border-gray-200 text-gray-700 hover:bg-gray-100 justify-center" onClick={() => setDetailOrder(order)} aria-label={`Voir commande ${order.id.slice(0, 8)}`}>Voir details</Button>
                    <Button size="sm" variant="ghost" className="flex-1 bg-blue-50 border border-blue-200 text-blue-700 hover:bg-blue-100 justify-center" onClick={() => openStatusModal(order)} aria-label={`Changer statut commande ${order.id.slice(0, 8)}`}>Changer statut</Button>
                  </div>
                </div>
              ))}

              {/* Pagination mobile */}
              {meta.pages > 1 && (
                <div className="flex items-center justify-between bg-white border border-gray-100 rounded-xl px-4 py-3">
                  <p className="text-xs text-gray-500 font-sans">
                    {meta.page}/{meta.pages} — {meta.total} commande{meta.total > 1 ? "s" : ""}
                  </p>
                  <div className="flex gap-2">
                    <Button size="sm" variant="ghost" className="border border-gray-200" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} aria-label="Page precedente"><ChevronLeft size={14} /></Button>
                    <Button size="sm" variant="ghost" className="border border-gray-200" disabled={page >= meta.pages} onClick={() => setPage((p) => Math.min(meta.pages, p + 1))} aria-label="Page suivante"><ChevronRight size={14} /></Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Modal detail commande */}
      <Modal
        isOpen={!!detailOrder}
        onClose={() => setDetailOrder(null)}
        title="Detail de la commande"
        size="lg"
      >
        {detailOrder && (
          <div className="space-y-4">
            {/* Header info */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="text-xs text-gray-500 font-sans">ID commande</p>
                <code className="text-sm font-bold text-gray-800 font-mono">
                  #{detailOrder.id.slice(0, 8).toUpperCase()}
                </code>
              </div>
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="text-xs text-gray-500 font-sans">Statut</p>
                <StatusBadge status={detailOrder.status} />
              </div>
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="text-xs text-gray-500 font-sans">Client</p>
                <p className="text-sm font-semibold text-gray-800">{detailOrder.user?.name}</p>
                <p className="text-xs text-gray-400">{detailOrder.user?.email}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="text-xs text-gray-500 font-sans">Livraison</p>
                <p className="text-sm font-semibold text-gray-800">
                  {detailOrder.address?.commune}
                </p>
                <p className="text-xs text-gray-400">{detailOrder.address?.quartier}</p>
              </div>
            </div>

            {/* Articles */}
            <div>
              <p className="text-sm font-semibold text-gray-700 font-sans mb-2">
                Articles ({detailOrder.items?.length ?? 0})
              </p>
              <div className="divide-y divide-gray-100 border border-gray-100 rounded-xl overflow-hidden">
                {detailOrder.items?.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between px-4 py-2.5">
                    <span className="text-sm font-sans text-gray-700 truncate flex-1">
                      {item.product?.name}
                    </span>
                    <span className="text-xs text-gray-400 font-sans mx-3">x{item.quantity}</span>
                    <span className="text-sm font-bold font-display text-gray-900 whitespace-nowrap">
                      {formatFCFA(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Total + paiement */}
            <div className="bg-[#E8F5E9] rounded-xl px-4 py-3 flex items-center justify-between">
              <span className="text-sm font-semibold font-sans text-[#1B5E20]">
                Total — A payer en cash
              </span>
              <span className="font-display font-extrabold text-xl text-[#1B5E20]">
                {formatFCFA(detailOrder.total)}
              </span>
            </div>

            <div className="flex justify-end pt-1">
              <Button variant="ghost" size="md" onClick={() => setDetailOrder(null)}>
                Fermer
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal changement de statut */}
      <Modal
        isOpen={!!statusModal}
        onClose={() => setStatusModal(null)}
        title="Changer le statut"
        size="sm"
      >
        {statusModal && (
          <div className="space-y-4">
            <div className="bg-gray-50 rounded-xl p-3">
              <p className="text-xs text-gray-500 font-sans">Commande</p>
              <p className="text-sm font-bold text-gray-800 font-mono">
                #{statusModal.id.slice(0, 8).toUpperCase()}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Statut actuel : <StatusBadge status={statusModal.status} />
              </p>
            </div>

            <div>
              <label htmlFor="new-status" className="block text-sm font-semibold text-gray-700 font-sans mb-1.5">
                Nouveau statut
              </label>
              <select
                id="new-status"
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value as OrderStatus)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm font-sans focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange bg-white"
              >
                {MUTABLE_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {STATUS_CONFIG[s]?.label ?? s}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-3 justify-end pt-1">
              <Button variant="ghost" size="md" onClick={() => setStatusModal(null)} disabled={changingStatus}>
                Annuler
              </Button>
              <Button
                variant="primary"
                size="md"
                onClick={handleStatusChange}
                loading={changingStatus}
              >
                Confirmer
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
