"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle, Circle, Package, MapPin, Phone } from "@/lib/icons";
import { formatFCFA } from "@/lib/utils";
import { ordersApi } from "@/lib/api";
import { useAuthStore } from "@/store/auth";

const STEPS = [
  { key: "PENDING_CASH", label: "Commande reçue" },
  { key: "CONFIRMED",    label: "Confirmée" },
  { key: "PROCESSING",   label: "En préparation" },
  { key: "SHIPPED",      label: "En livraison" },
  { key: "DELIVERED",    label: "Livrée" },
];

interface OrderItem { name?: string; product?: { name?: string }; quantity?: number; price?: number; unitPrice?: number; }
interface Address { label?: string; commune?: string; quartier?: string; phone?: string; }
interface Order {
  id: string;
  createdAt?: string;
  status: string;
  items: OrderItem[];
  address?: Address;
  deliveryAddress?: Address;
  subtotal?: number;
  shippingFee?: number;
  total?: number;
}

export default function SuiviCommandePage({ params }: { params: { id: string } }) {
  const { token } = useAuthStore();
  const [order, setOrder]   = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) { setLoading(false); return; }
    ordersApi.get(token, params.id)
      .then((data) => setOrder(data as Order))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [token, params.id]);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8 space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-100 h-32 animate-pulse" />
        ))}
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8 text-center text-gray-400">
        <p>Commande introuvable.</p>
        <Link href="/compte/commandes" className="text-brand-orange hover:underline text-sm mt-2 inline-block">
          ← Retour aux commandes
        </Link>
      </div>
    );
  }

  const currentIdx = STEPS.findIndex((s) => s.key === order.status);
  const address    = order.address ?? order.deliveryAddress;
  const dateStr    = order.createdAt
    ? new Date(order.createdAt).toLocaleDateString("fr-CI", { day: "2-digit", month: "long", year: "numeric" })
    : "";
  const subtotal   = order.subtotal ?? 0;
  const shipping   = order.shippingFee ?? 0;
  const total      = order.total ?? subtotal + shipping;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex items-center gap-2 mb-6">
        <Link href="/compte/commandes" className="text-sm text-gray-500 hover:text-brand-orange">
          ← Mes commandes
        </Link>
      </div>

      <h1 className="font-display text-xl md:text-2xl font-bold text-gray-900 mb-1">
        Commande #{params.id}
      </h1>
      {dateStr && <p className="text-sm text-gray-500 mb-8">{dateStr}</p>}

      {/* Timeline */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 mb-6">
        <h2 className="font-display font-bold text-gray-900 mb-5">Suivi</h2>
        <div className="space-y-0">
          {STEPS.map((step, idx) => {
            const done   = idx < currentIdx;
            const active = idx === currentIdx;
            return (
              <div key={step.key} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                    done ? "bg-green-500" : active ? "bg-brand-orange animate-pulse" : "bg-gray-200"
                  }`}>
                    {done
                      ? <CheckCircle className="w-4 h-4 text-white" />
                      : <Circle className={`w-4 h-4 ${active ? "text-white" : "text-gray-400"}`} />
                    }
                  </div>
                  {idx < STEPS.length - 1 && (
                    <div className={`w-0.5 h-8 ${done ? "bg-green-300" : "bg-gray-200"}`} />
                  )}
                </div>
                <p className={`pt-1 text-sm font-medium ${
                  done ? "text-green-700" : active ? "text-brand-orange font-bold" : "text-gray-400"
                }`}>
                  {step.label}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Articles */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 mb-6">
        <h2 className="font-display font-bold text-gray-900 mb-4">Articles</h2>
        {order.items.map((item, idx) => {
          const name  = item.name ?? item.product?.name ?? "Article";
          const qty   = item.quantity ?? 1;
          const price = item.price ?? item.unitPrice ?? 0;
          return (
            <div key={idx} className="flex justify-between items-center py-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center">
                  <Package className="w-5 h-5 text-gray-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{name}</p>
                  <p className="text-xs text-gray-500">Qté : {qty}</p>
                </div>
              </div>
              <span className="font-display font-bold text-gray-900">{formatFCFA(price)}</span>
            </div>
          );
        })}
      </div>

      {/* Adresse */}
      {address && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 mb-6">
          <h2 className="font-display font-bold text-gray-900 mb-3">Adresse de livraison</h2>
          <div className="flex gap-3 text-sm text-gray-700">
            <MapPin className="w-4 h-4 text-brand-orange mt-0.5 shrink-0" />
            <div>
              {address.label && <p className="font-medium">{address.label}{address.commune ? ` — ${address.commune}` : ""}</p>}
              {address.quartier && <p>{address.quartier}</p>}
            </div>
          </div>
          {address.phone && (
            <div className="flex gap-3 text-sm text-gray-700 mt-2">
              <Phone className="w-4 h-4 text-brand-orange mt-0.5 shrink-0" />
              <p>{address.phone}</p>
            </div>
          )}
        </div>
      )}

      {/* Cash */}
      <div className="bg-brand-cash rounded-xl p-5 text-white mb-6">
        <p className="font-display font-bold text-lg mb-1">Paiement Cash à la Livraison</p>
        <p className="text-sm opacity-90 mb-3">
          Préparez <strong>{formatFCFA(total)}</strong> en espèces pour le livreur.
        </p>
        {(subtotal > 0 || shipping > 0) && (
          <div className="bg-white/20 rounded-lg p-3 text-xs flex flex-wrap gap-x-1 gap-y-0.5">
            <span>Sous-total {formatFCFA(subtotal)}</span>
            <span>·</span>
            <span>Livraison {formatFCFA(shipping)}</span>
            <span>=</span>
            <strong>{formatFCFA(total)}</strong>
          </div>
        )}
      </div>

      <Link
        href="/faq"
        className="block text-center text-sm text-brand-navy hover:underline"
      >
        Un problème ? Contacter le support →
      </Link>
    </div>
  );
}
