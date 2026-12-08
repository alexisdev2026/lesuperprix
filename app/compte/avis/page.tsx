"use client";

import { useState, useEffect } from "react";
import { z } from "zod";
import { Star, Package, CheckCircle } from "@/lib/icons";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { useToastStore } from "@/lib/toast";
import { cn } from "@/lib/utils";
import { ordersApi, reviewsApi } from "@/lib/api";
import { useAuthStore } from "@/store/auth";

interface PendingReview {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  deliveredAt: string;
}

const OrderItemSchema = z.object({
  productId: z.string().optional(),
  product: z.object({ id: z.string().optional(), name: z.string().optional() }).optional(),
});

const OrderSchema = z.object({
  id: z.string(),
  status: z.string(),
  createdAt: z.string(),
  updatedAt: z.string().optional(),
  items: z.array(OrderItemSchema).default([]),
});

const ListResponseSchema = z.object({ data: z.array(OrderSchema) });

/** Produits des commandes livrées, dédoublonnés par produit. */
function toPendingReviews(orders: z.infer<typeof OrderSchema>[]): PendingReview[] {
  const seen = new Set<string>();
  const result: PendingReview[] = [];
  for (const order of orders) {
    if (order.status !== "DELIVERED") continue;
    for (const item of order.items) {
      const productId = item.productId ?? item.product?.id;
      if (!productId || seen.has(productId)) continue;
      seen.add(productId);
      result.push({
        id: `${order.id}-${productId}`,
        orderId: order.id,
        productId,
        productName: item.product?.name ?? "Produit",
        deliveredAt: order.updatedAt ?? order.createdAt,
      });
    }
  }
  return result;
}

function StarInput({
  value,
  onChange,
}: {
  value: number;
  onChange: (val: number) => void;
}) {
  const [hovered, setHovered] = useState(0);

  return (
    <div className="flex gap-1" role="radiogroup" aria-label="Note sur 5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          role="radio"
          aria-checked={value === star}
          aria-label={`${star} etoile${star > 1 ? "s" : ""}`}
          onClick={() => onChange(star)}
          onMouseEnter={() => setHovered(star)}
          onMouseLeave={() => setHovered(0)}
          className="p-0.5 transition-transform hover:scale-110"
        >
          <Star
            size={28}
            className={cn(
              "transition-colors",
              star <= (hovered || value)
                ? "fill-amber-400 text-amber-400"
                : "text-gray-300"
            )}
          />
        </button>
      ))}
    </div>
  );
}

export default function AvisPage() {
  const { show } = useToastStore();
  const token = useAuthStore((s) => s.token);
  const [pendingItems, setPendingItems] = useState<PendingReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (!token) { setLoading(false); return; }
    ordersApi.list(token)
      .then((res) => {
        const parsed = ListResponseSchema.safeParse(res);
        setPendingItems(parsed.success ? toPendingReviews(parsed.data.data) : []);
      })
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  }, [token]);
  const [modalOpen, setModalOpen] = useState(false);
  const [target, setTarget] = useState<PendingReview | null>(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const openModal = (item: PendingReview) => {
    setTarget(item);
    setRating(0);
    setComment("");
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setTarget(null);
  };

  const handleSubmit = async () => {
    if (!target || !token || rating === 0 || comment.trim().length < 10) return;
    setSubmitting(true);
    try {
      await reviewsApi.create(token, {
        productId: target.productId,
        rating,
        comment: comment.trim(),
      });
      setPendingItems((prev) => prev.filter((p) => p.id !== target.id));
      show("Avis publié avec succès !", "success");
      closeModal();
    } catch (err) {
      show(err instanceof Error ? err.message : "Impossible de publier l'avis", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const canSubmit = rating > 0 && comment.trim().length >= 10;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl md:text-2xl font-display font-extrabold text-gray-900">Mes avis</h1>
        <p className="text-sm text-gray-500 font-sans mt-1">
          Partagez votre experience sur vos achats livres.
        </p>
      </div>

      {loading ? (
        <div className="space-y-4" aria-busy="true">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex items-center gap-4 animate-pulse">
              <div className="w-16 h-16 rounded-xl bg-gray-100 flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-100 rounded w-2/3" />
                <div className="h-3 bg-gray-100 rounded w-1/3" />
              </div>
            </div>
          ))}
        </div>
      ) : loadError ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center">
          <p className="text-gray-500 text-sm font-sans">
            Impossible de charger vos achats. Réessayez plus tard.
          </p>
        </div>
      ) : pendingItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center">
          <div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={32} className="text-green-500" />
          </div>
          <h2 className="font-display font-bold text-gray-900 text-lg mb-1">
            Aucun avis en attente
          </h2>
          <p className="text-gray-400 text-sm font-sans">
            Les produits de vos commandes livrées apparaîtront ici.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {pendingItems.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-col sm:flex-row sm:items-center gap-4"
            >
              {/* Image placeholder */}
              <div className="w-16 h-16 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">
                <Package size={24} className="text-gray-400" />
              </div>

              {/* Infos */}
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 font-sans text-sm truncate">
                  {item.productName}
                </p>
                <p className="text-xs text-gray-400 font-sans mt-0.5">
                  Commande {item.orderId} · Livre le{" "}
                  {new Date(item.deliveredAt).toLocaleDateString("fr-CI", {
                    day: "2-digit",
                    month: "long",
                  })}
                </p>

                {/* Etoiles placeholder */}
                <div className="flex gap-0.5 mt-1.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      size={14}
                      className="text-gray-200"
                    />
                  ))}
                </div>
              </div>

              {/* Action */}
              <Button
                variant="primary"
                size="sm"
                onClick={() => openModal(item)}
                className="flex-shrink-0 w-full sm:w-auto"
              >
                <Star size={14} />
                Laisser un avis
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Modal avis */}
      <Modal isOpen={modalOpen} onClose={closeModal} title="Laisser un avis" size="md">
        {target && (
          <div className="space-y-5">
            {/* Produit */}
            <div className="flex items-center gap-3 bg-gray-50 rounded-xl p-3">
              <div className="w-12 h-12 rounded-lg bg-gray-200 flex items-center justify-center flex-shrink-0">
                <Package size={20} className="text-gray-400" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-gray-900 font-sans truncate">
                  {target.productName}
                </p>
                <p className="text-xs text-gray-400 font-sans">Commande {target.orderId}</p>
              </div>
            </div>

            {/* Note etoiles */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 font-sans mb-2">
                Votre note <span className="text-red-500">*</span>
              </label>
              <StarInput value={rating} onChange={setRating} />
              {rating > 0 && (
                <p className="text-xs text-amber-600 font-sans mt-1.5">
                  {["", "Tres mauvais", "Mauvais", "Moyen", "Bon", "Excellent"][rating]}
                </p>
              )}
            </div>

            {/* Commentaire */}
            <div>
              <label
                htmlFor="review-comment"
                className="block text-sm font-semibold text-gray-700 font-sans mb-1.5"
              >
                Votre commentaire <span className="text-red-500">*</span>
              </label>
              <textarea
                id="review-comment"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={4}
                placeholder="Partagez votre experience avec ce produit (min. 10 caracteres)..."
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm font-sans text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange resize-none"
              />
              <p className="text-xs text-gray-400 font-sans mt-1 text-right">
                {comment.trim().length}/10 min.
              </p>
            </div>

            {/* Achat verifie */}
            <div className="flex items-center gap-2.5 bg-green-50 border border-green-100 rounded-xl px-3 py-2.5">
              <input
                type="checkbox"
                id="verified"
                checked
                disabled
                className="w-4 h-4 accent-green-600 cursor-not-allowed"
              />
              <label
                htmlFor="verified"
                className="text-sm text-green-800 font-sans font-medium flex items-center gap-1.5"
              >
                <CheckCircle size={14} className="text-green-600" />
                Achat verifie
              </label>
            </div>

            {/* Actions */}
            <div className="flex gap-3 justify-end pt-1">
              <Button variant="ghost" size="md" onClick={closeModal}>
                Annuler
              </Button>
              <Button
                variant="primary"
                size="md"
                loading={submitting}
                disabled={!canSubmit || submitting}
                onClick={handleSubmit}
              >
                <Star size={16} />
                Publier l'avis
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
