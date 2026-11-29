"use client";

import { Phone, CheckCircle2, Package, Truck } from "@/lib/icons";
import { formatFCFA, cn } from "@/lib/utils";
import Button from "@/components/ui/Button";

export interface VendorOrder {
  id: string;
  date: string;
  customer: string;
  phone: string;
  items: string[];
  total: number;
  status: string;
  address: string;
}

const STATUS_META: Record<
  string,
  { label: string; badgeClass: string; action?: { label: string; next: string; variant: "primary" | "secondary" | "outline" } }
> = {
  PENDING_CASH: {
    label: "En attente",
    badgeClass: "bg-yellow-100 text-yellow-800",
    action: { label: "Confirmer", next: "CONFIRMED", variant: "primary" },
  },
  CONFIRMED: {
    label: "Confirme",
    badgeClass: "bg-blue-100 text-blue-800",
    action: { label: "Preparer", next: "PROCESSING", variant: "outline" },
  },
  PROCESSING: {
    label: "En preparation",
    badgeClass: "bg-purple-100 text-purple-700",
    action: { label: "Expedier", next: "SHIPPED", variant: "secondary" },
  },
  SHIPPED: {
    label: "Expedie",
    badgeClass: "bg-amber-100 text-amber-700",
  },
  DELIVERED: {
    label: "Livree",
    badgeClass: "bg-green-100 text-green-800",
  },
  CANCELLED: {
    label: "Annulee",
    badgeClass: "bg-red-100 text-red-700",
  },
};

interface OrderTableProps {
  orders: VendorOrder[];
  onStatusChange: (id: string, status: string) => void;
}

function ActionCell({ order, onStatusChange }: { order: VendorOrder; onStatusChange: (id: string, status: string) => void }) {
  const meta = STATUS_META[order.status];
  if (!meta) return <span className="text-xs text-gray-400">—</span>;

  if (!meta.action) {
    if (order.status === "SHIPPED") {
      return (
        <span className="inline-flex items-center gap-1 text-xs text-gray-400 font-medium">
          <Truck size={13} />
          En livraison
        </span>
      );
    }
    if (order.status === "DELIVERED") {
      return (
        <span className="inline-flex items-center gap-1 text-xs text-green-700 font-semibold bg-green-100 px-2 py-0.5 rounded-full">
          <CheckCircle2 size={13} />
          Livree
        </span>
      );
    }
    return <span className="text-xs text-gray-400">—</span>;
  }

  return (
    <Button
      size="sm"
      variant={meta.action.variant}
      onClick={() => onStatusChange(order.id, meta.action!.next)}
    >
      {meta.action.label}
    </Button>
  );
}

export default function OrderTable({ orders, onStatusChange }: OrderTableProps) {
  if (orders.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm py-16 text-center text-gray-400">
        <Package size={40} className="mx-auto mb-3 text-gray-200" />
        <p className="font-semibold text-gray-500 text-sm">Aucune commande dans cet onglet.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Desktop table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-gray-500 uppercase tracking-wide bg-gray-50 border-b border-gray-100">
              <th className="px-4 py-3 font-medium">#ID</th>
              <th className="px-4 py-3 font-medium">Client</th>
              <th className="px-4 py-3 font-medium">Articles</th>
              <th className="px-4 py-3 font-medium">Total</th>
              <th className="px-4 py-3 font-medium">Statut</th>
              <th className="px-4 py-3 font-medium">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {orders.map((order) => {
              const meta = STATUS_META[order.status] ?? {
                label: order.status,
                badgeClass: "bg-gray-100 text-gray-700",
              };
              return (
                <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3.5">
                    <span className="font-mono text-xs font-semibold text-gray-700">
                      {order.id}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-gray-900 text-sm">{order.customer}</p>
                    <a
                      href={`tel:${order.phone.replace(/\s/g, "")}`}
                      className="inline-flex items-center gap-1 text-xs text-gray-400 hover:text-brand-orange transition-colors"
                    >
                      <Phone size={11} />
                      {order.phone}
                    </a>
                  </td>
                  <td className="px-4 py-3.5 text-gray-600 max-w-[200px]">
                    <p className="text-xs line-clamp-2">{order.items.join(", ")}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="font-display font-bold text-gray-900">
                      {formatFCFA(order.total)}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={cn(
                        "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold",
                        meta.badgeClass
                      )}
                    >
                      {meta.label}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <ActionCell order={order} onStatusChange={onStatusChange} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden divide-y divide-gray-100">
        {orders.map((order) => {
          const meta = STATUS_META[order.status] ?? {
            label: order.status,
            badgeClass: "bg-gray-100 text-gray-700",
          };
          return (
            <div key={order.id} className="px-4 py-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-gray-700">{order.id}</span>
                <span
                  className={cn(
                    "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold",
                    meta.badgeClass
                  )}
                >
                  {meta.label}
                </span>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-900">{order.customer}</p>
                <a
                  href={`tel:${order.phone.replace(/\s/g, "")}`}
                  className="inline-flex items-center gap-1 text-xs text-gray-400 hover:text-brand-orange transition-colors"
                >
                  <Phone size={11} />
                  {order.phone}
                </a>
              </div>

              <p className="text-xs text-gray-500 line-clamp-2">{order.items.join(", ")}</p>

              <div className="flex items-center justify-between pt-1">
                <span className="font-display font-bold text-brand-orange">
                  {formatFCFA(order.total)}
                </span>
                <ActionCell order={order} onStatusChange={onStatusChange} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
