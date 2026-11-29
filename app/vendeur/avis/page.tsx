"use client";

import { useState, useMemo } from "react";
import { Star, MessageSquare, ThumbsUp } from "@/lib/icons";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { cn } from "@/lib/utils";

interface Review {
  id: string;
  product: string;
  author: string;
  rating: number;
  comment: string;
  date: string;
  helpful: number;
  reply?: string;
}

const MOCK_REVIEWS: Review[] = [
  {
    id: "r1",
    product: "Casque Bluetooth JBL Tune 520BT",
    author: "Kouassi Jean-Baptiste",
    rating: 5,
    comment: "Excellent casque ! Son très clair, confortable. La livraison cash était parfaite, le livreur très sympa.",
    date: "2026-05-25T10:30:00Z",
    helpful: 12,
  },
  {
    id: "r2",
    product: "Batterie Externe Anker 20000 mAh",
    author: "Adjo Marie-Claire",
    rating: 4,
    comment: "Bonne batterie, charge rapide comme décrit. Légèrement plus lourde qu'attendu mais ça va.",
    date: "2026-05-24T14:20:00Z",
    helpful: 7,
    reply: "Merci pour votre retour ! Le poids est effectivement un peu plus élevé du fait de la grande capacité.",
  },
  {
    id: "r3",
    product: "Montre Connectee Xiaomi Band 8",
    author: "Kone Ibrahim",
    rating: 5,
    comment: "Super montre pour le prix ! Très précise pour le sport. Je recommande vivement.",
    date: "2026-05-23T09:15:00Z",
    helpful: 15,
  },
  {
    id: "r4",
    product: "Ecouteurs Sans Fil TWS Pro",
    author: "Bamba Fatou",
    rating: 3,
    comment: "Correct mais la réduction de bruit n'est pas aussi efficace qu'indiqué dans la description.",
    date: "2026-05-22T16:45:00Z",
    helpful: 4,
  },
  {
    id: "r5",
    product: "Chargeur USB-C 65W GaN",
    author: "Yao Celestin",
    rating: 5,
    comment: "Parfait ! Charge mon MacBook super vite. Très compact pour la puissance qu'il délivre.",
    date: "2026-05-21T11:00:00Z",
    helpful: 9,
  },
  {
    id: "r6",
    product: "Batterie Externe Anker 20000 mAh",
    author: "Diallo Aminata",
    rating: 2,
    comment: "La batterie ne tient pas ses promesses en termes d'autonomie. Déçue.",
    date: "2026-05-20T08:30:00Z",
    helpful: 2,
  },
];

type RatingFilter = "ALL" | 1 | 2 | 3 | 4 | 5;

function StarRow({ rating, max = 5 }: { rating: number; max?: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: max }).map((_, i) => (
        <Star
          key={i}
          size={14}
          className={i < rating ? "text-yellow-400 fill-yellow-400" : "text-gray-200 fill-gray-200"}
        />
      ))}
    </div>
  );
}

export default function VendeurAvisPage() {
  const [filter, setFilter] = useState<RatingFilter>("ALL");
  const [replyTarget, setReplyTarget] = useState<Review | null>(null);
  const [replyText, setReplyText] = useState("");
  const [reviews, setReviews] = useState<Review[]>(MOCK_REVIEWS);

  const filtered = useMemo(
    () => (filter === "ALL" ? reviews : reviews.filter((r) => r.rating === filter)),
    [reviews, filter]
  );

  const avgRating = reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;

  const ratingCounts = [5, 4, 3, 2, 1].map((n) => ({
    n,
    count: reviews.filter((r) => r.rating === n).length,
  }));

  const openReply = (review: Review) => {
    setReplyTarget(review);
    setReplyText(review.reply ?? "");
  };

  const submitReply = () => {
    if (!replyTarget || !replyText.trim()) return;
    setReviews((prev) =>
      prev.map((r) => (r.id === replyTarget.id ? { ...r, reply: replyText.trim() } : r))
    );
    setReplyTarget(null);
    setReplyText("");
  };

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-display font-extrabold text-gray-900">Avis clients</h1>
        <p className="text-sm text-gray-500 font-sans mt-1">
          {reviews.length} avis sur vos produits
        </p>
      </div>

      {/* Résumé */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5 grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Note globale */}
        <div className="flex items-center justify-center sm:justify-start gap-5">
          <div className="text-center">
            <p className="font-display text-5xl font-extrabold text-gray-900">
              {avgRating.toFixed(1)}
            </p>
            <StarRow rating={Math.round(avgRating)} />
            <p className="text-xs text-gray-400 mt-1">{reviews.length} avis</p>
          </div>
        </div>

        {/* Distribution */}
        <div className="space-y-1.5">
          {ratingCounts.map(({ n, count }) => {
            const pct = reviews.length ? Math.round((count / reviews.length) * 100) : 0;
            return (
              <div key={n} className="flex items-center gap-2 text-xs font-sans">
                <span className="w-3 text-gray-600">{n}</span>
                <Star size={10} className="text-yellow-400 fill-yellow-400 flex-shrink-0" />
                <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-yellow-400 rounded-full"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-6 text-right text-gray-500">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filtres */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 overflow-x-auto">
        {([
          { key: "ALL", label: "Tous" },
          { key: 5, label: "5 ★" },
          { key: 4, label: "4 ★" },
          { key: 3, label: "3 ★" },
          { key: 2, label: "2 ★" },
          { key: 1, label: "1 ★" },
        ] as { key: RatingFilter; label: string }[]).map(({ key, label }) => (
          <button
            key={String(key)}
            onClick={() => setFilter(key)}
            className={cn(
              "px-3 py-1.5 rounded-lg text-sm font-medium font-sans whitespace-nowrap transition-colors",
              filter === key
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Liste */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center">
          <Star size={40} className="text-gray-200 mx-auto mb-3" />
          <p className="text-gray-500">Aucun avis dans cette catégorie.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((review) => (
            <div
              key={review.id}
              className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5 space-y-3"
            >
              {/* Header */}
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-brand-orange/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-brand-orange font-display font-bold text-sm">
                      {review.author.charAt(0)}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{review.author}</p>
                    <p className="text-xs text-gray-400 font-sans truncate">
                      {new Date(review.date).toLocaleDateString("fr-CI", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                      {" · "}{review.product}
                    </p>
                  </div>
                </div>
                <StarRow rating={review.rating} />
              </div>

              {/* Commentaire */}
              <p className="text-sm text-gray-700 font-sans leading-relaxed">{review.comment}</p>

              {/* Helpful */}
              <div className="flex items-center gap-1 text-xs text-gray-400">
                <ThumbsUp size={12} />
                <span>{review.helpful} personnes ont trouvé cet avis utile</span>
              </div>

              {/* Réponse existante */}
              {review.reply && (
                <div className="bg-brand-orange/5 border-l-2 border-brand-orange rounded-r-xl px-4 py-2.5">
                  <p className="text-xs font-semibold text-brand-orange mb-0.5">Votre réponse</p>
                  <p className="text-sm text-gray-700 font-sans">{review.reply}</p>
                </div>
              )}

              {/* Action répondre */}
              <div className="pt-1">
                <Button
                  size="sm"
                  variant="ghost"
                  className="border border-gray-200 text-gray-600 hover:bg-gray-50"
                  onClick={() => openReply(review)}
                >
                  <MessageSquare size={14} />
                  {review.reply ? "Modifier la réponse" : "Répondre"}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal réponse */}
      <Modal
        isOpen={!!replyTarget}
        onClose={() => setReplyTarget(null)}
        title="Répondre à l'avis"
        size="md"
      >
        {replyTarget && (
          <div className="space-y-4">
            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-1">
                <StarRow rating={replyTarget.rating} />
                <span className="text-xs text-gray-500">{replyTarget.author}</span>
              </div>
              <p className="text-sm text-gray-700">{replyTarget.comment}</p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Votre réponse
              </label>
              <textarea
                rows={4}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Répondez de manière professionnelle et courtoise..."
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm font-sans focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange resize-none"
              />
              <p className="text-xs text-gray-400 mt-1 text-right">{replyText.length} caractères</p>
            </div>

            <div className="flex gap-3 justify-end">
              <Button variant="ghost" size="md" onClick={() => setReplyTarget(null)}>
                Annuler
              </Button>
              <Button
                variant="primary"
                size="md"
                onClick={submitReply}
                disabled={!replyText.trim()}
              >
                <MessageSquare size={16} />
                Publier la réponse
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
