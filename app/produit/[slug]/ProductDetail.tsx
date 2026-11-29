"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Package,
  Heart,
  ShoppingCart,
  Truck,
  Plus,
  Minus,
  ChevronRight,
  Star,
  CheckCircle,
} from "@/lib/icons";
import { Product } from "@/types";
import { useCartStore } from "@/store/cart";
import { useWishlistStore } from "@/store/wishlist";
import { useAuthStore } from "@/store/auth";
import { formatFCFA, formatCountdown, cn } from "@/lib/utils";
import StarRating from "@/components/ui/StarRating";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import ProductCard from "@/components/product/ProductCard";
import { FormField, inputCls, textareaCls } from "@/components/ui/FormField";

interface Props {
  product: Product;
  similar: Product[];
}

export default function ProductDetail({ product, similar }: Props) {
  const addItem = useCartStore((s) => s.addItem);
  const toggle = useWishlistStore((s) => s.toggle);
  const isWished = useWishlistStore((s) => s.has(product.id));

  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<"description" | "avis">("description");
  const [addedToCart, setAddedToCart] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [countdown, setCountdown] = useState("");

  // Review form state
  const user = useAuthStore((s) => s.user);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewHover, setReviewHover] = useState(0);
  const [reviewName, setReviewName] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewErrors, setReviewErrors] = useState<{ rating?: string; name?: string; comment?: string }>({});
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [reviewLoading, setReviewLoading] = useState(false);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: typeof reviewErrors = {};
    if (!reviewRating) errs.rating = "Sélectionnez une note";
    if (!user && reviewName.trim().length < 2) errs.name = "Entrez votre prénom (2 caractères min.)";
    if (reviewComment.trim().length < 10) errs.comment = "Le commentaire doit faire au moins 10 caractères";
    if (Object.keys(errs).length) { setReviewErrors(errs); return; }
    setReviewErrors({});
    setReviewLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    setReviewLoading(false);
    setReviewSubmitted(true);
  };

  useEffect(() => {
    if (!product.isFlashSale || !product.flashSaleEndsAt) return;
    const update = () => setCountdown(formatCountdown(product.flashSaleEndsAt!));
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [product.isFlashSale, product.flashSaleEndsAt]);

  const hasDiscount = product.originalPrice && product.originalPrice > product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.originalPrice! - product.price) / product.originalPrice!) * 100)
    : 0;

  const stockStatus =
    product.stock === 0
      ? "rupture"
      : product.stock <= 5
      ? "limite"
      : "disponible";

  const handleAddToCart = () => {
    addItem(product, quantity);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  // Fake "X people watching" for social proof (replace with real data later)
  const viewersCount = Math.floor(Math.random() * 12) + 3;

  const badgeVariant = product.isFlashSale ? "FLASH" : product.badge ?? undefined;

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 pb-24 lg:pb-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1 text-xs text-gray-400 font-sans mb-6">
        <Link href="/" className="hover:text-brand-orange transition-colors">
          Accueil
        </Link>
        <ChevronRight size={12} />
        <Link href={`/categories/${product.category.slug}`} className="hover:text-brand-orange transition-colors">
          {product.category.name}
        </Link>
        <ChevronRight size={12} />
        <span className="text-gray-600 line-clamp-1">{product.name}</span>
      </nav>

      {/* Main grid */}
      <div className="flex flex-col lg:flex-row gap-8 mb-12">
        {/* LEFT — Images */}
        <div className="lg:w-[45%] space-y-3">
          {/* Main image */}
          <div className="relative rounded-xl overflow-hidden bg-gray-50 border border-gray-100 aspect-[4/3] sm:aspect-square flex items-center justify-center">
            {!imgError && product.images[selectedImage] ? (
              <Image
                src={product.images[selectedImage]}
                alt={product.name}
                width={600}
                height={600}
                className="w-full h-full object-contain"
                onError={() => setImgError(true)}
                priority
              />
            ) : (
              <div className="flex flex-col items-center gap-3 text-gray-300">
                <Package size={80} />
                <span className="text-sm font-sans">Aperçu non disponible</span>
              </div>
            )}

            {/* Badge */}
            {badgeVariant && (
              <div className="absolute top-3 left-3">
                <Badge variant={badgeVariant} />
              </div>
            )}

            {/* Wishlist overlay */}
            <button
              onClick={() => toggle(product)}
              aria-label={isWished ? "Retirer des favoris" : "Ajouter aux favoris"}
              className="absolute top-3 right-3 w-10 h-10 bg-white rounded-full shadow-md flex items-center justify-center hover:bg-gray-50 transition-colors"
            >
              <Heart
                size={18}
                className={cn(
                  "transition-colors",
                  isWished ? "fill-red-500 text-red-500" : "text-gray-400"
                )}
              />
            </button>
          </div>

          {/* Thumbnails */}
          {product.images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  aria-label={`Image ${i + 1}`}
                  className={cn(
                    "w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors flex-shrink-0 bg-gray-50",
                    selectedImage === i
                      ? "border-brand-orange"
                      : "border-gray-100 hover:border-gray-300"
                  )}
                >
                  <Image
                    src={img}
                    alt={`${product.name} image ${i + 1}`}
                    width={64}
                    height={64}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT — Product info */}
        <div className="flex-1 space-y-4">
          {/* Brand + category */}
          <div className="flex items-center gap-2 text-xs text-gray-400 font-sans">
            <span className="font-semibold text-brand-navy">{product.brand}</span>
            <span>•</span>
            <span>{product.category.name}</span>
          </div>

          {/* Name */}
          <h1 className="font-display text-2xl md:text-3xl font-bold text-gray-900 leading-tight">
            {product.name}
          </h1>

          {/* Rating + stats */}
          <div className="flex items-center gap-3 flex-wrap">
            <StarRating rating={product.avgRating} count={product.reviewCount} size="md" />
            <span className="text-xs text-gray-400 font-sans">
              {product.soldCount.toLocaleString("fr-CI")} vendus
            </span>
          </div>

          {/* Flash sale banner */}
          {product.isFlashSale && countdown && countdown !== "Terminé" && (
            <div className="bg-brand-orange text-white rounded-lg px-4 py-2.5 flex items-center justify-between flex-wrap gap-1">
              <span className="font-semibold text-sm">⚡ Vente Flash</span>
              <span className="font-display font-bold text-sm">Se termine dans {countdown}</span>
            </div>
          )}

          {/* Price */}
          <div className="space-y-1">
            <div className="flex items-baseline gap-3 flex-wrap">
              <span className="font-display text-2xl md:text-3xl font-extrabold text-gray-900">
                {formatFCFA(product.price)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-base text-gray-400 line-through font-sans">
                    {formatFCFA(product.originalPrice!)}
                  </span>
                  <span className="bg-red-100 text-red-600 text-sm font-bold px-2 py-0.5 rounded-md">
                    -{discountPct}%
                  </span>
                </>
              )}
            </div>
            {hasDiscount && (
              <p className="text-sm text-brand-cash font-semibold font-sans">
                Vous economisez {formatFCFA(product.originalPrice! - product.price)}
              </p>
            )}
          </div>

          {/* Stock status + social proof */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              {stockStatus === "disponible" && (
                <>
                  <CheckCircle size={16} className="text-brand-cash" />
                  <span className="text-sm font-semibold text-brand-cash font-sans">
                    En stock ({product.stock} disponibles)
                  </span>
                </>
              )}
              {stockStatus === "limite" && (
                <>
                  <CheckCircle size={16} className="text-amber-600" />
                  <span className="text-sm font-semibold text-amber-600 font-sans">
                    ⚠️ Stock limité — plus que {product.stock} !
                  </span>
                </>
              )}
              {stockStatus === "rupture" && (
                <span className="text-sm font-semibold text-red-500 font-sans">
                  Rupture de stock
                </span>
              )}
            </div>
            {stockStatus !== "rupture" && (
              <p className="text-xs text-gray-400 font-sans flex items-center gap-1">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                {viewersCount} personnes regardent ce produit en ce moment
              </p>
            )}
          </div>

          {/* Quantity selector */}
          {stockStatus !== "rupture" && (
            <div className="space-y-2">
              <p className="text-sm font-semibold text-gray-700 font-sans">Quantité</p>
              <div className="flex items-center gap-3 flex-wrap">
                <div className="flex items-center border-2 border-gray-200 rounded-lg overflow-hidden">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    aria-label="Diminuer la quantité"
                    className="w-11 h-11 flex items-center justify-center hover:bg-gray-50 transition-colors text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="w-12 text-center font-display font-bold text-lg text-gray-900">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    disabled={quantity >= product.stock}
                    aria-label="Augmenter la quantité"
                    className="w-11 h-11 flex items-center justify-center hover:bg-gray-50 transition-colors text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <Plus size={16} />
                  </button>
                </div>
                <span className="text-sm text-gray-400 font-sans">
                  Total : <span className="font-bold text-gray-700">{formatFCFA(product.price * quantity)}</span>
                </span>
              </div>
            </div>
          )}

          {/* Add to cart button */}
          <button
            onClick={handleAddToCart}
            disabled={stockStatus === "rupture"}
            aria-label={`Ajouter ${product.name} au panier`}
            className={cn(
              "w-full flex items-center justify-center gap-2 py-4 rounded-xl text-base font-bold font-display transition-all duration-200",
              stockStatus === "rupture"
                ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                : addedToCart
                ? "bg-brand-cash text-white"
                : "bg-brand-navy text-white hover:bg-brand-forest active:bg-brand-dark"
            )}
          >
            {addedToCart ? (
              <>
                <CheckCircle size={20} />
                Ajouté au panier !
              </>
            ) : (
              <>
                <ShoppingCart size={20} />
                {stockStatus === "rupture" ? "Rupture de stock" : "Ajouter au panier"}
              </>
            )}
          </button>

          {/* Cash badge */}
          <div className="bg-[#E8F5E9] border border-[#A5D6A7] rounded-xl px-4 py-3 flex items-center justify-center gap-2">
            <span className="text-[#1B5E20] font-bold text-sm font-sans">
              Paiement Cash a la Livraison
            </span>
          </div>

          {/* Delivery info */}
          <div className="flex items-center gap-2 text-sm text-gray-600 font-sans">
            <Truck size={16} className="text-brand-navy flex-shrink-0" />
            <span>Livraison estimée 24-48h à Abidjan</span>
          </div>

          {/* Specs */}
          {product.specs && Object.keys(product.specs).length > 0 && (
            <div className="border border-gray-100 rounded-xl overflow-x-auto">
              <p className="font-display font-bold text-sm text-gray-700 px-4 py-3 bg-gray-50 border-b border-gray-100">
                Caractéristiques
              </p>
              <table className="w-full text-sm font-sans">
                <tbody>
                  {Object.entries(product.specs).map(([key, val], i) => (
                    <tr
                      key={key}
                      className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}
                    >
                      <td className="px-4 py-2.5 text-gray-500 font-medium w-2/5 border-b border-gray-50">
                        {key}
                      </td>
                      <td className="px-4 py-2.5 text-gray-800 font-semibold border-b border-gray-50">
                        {val}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Tabs — Description / Avis */}
      <div className="mb-12">
        <div className="flex border-b border-gray-200 mb-6">
          <button
            onClick={() => setActiveTab("description")}
            className={cn(
              "px-5 py-3 text-sm font-semibold font-sans border-b-2 transition-colors",
              activeTab === "description"
                ? "border-brand-orange text-brand-orange"
                : "border-transparent text-gray-500 hover:text-gray-700"
            )}
          >
            Description
          </button>
          <button
            onClick={() => setActiveTab("avis")}
            className={cn(
              "px-5 py-3 text-sm font-semibold font-sans border-b-2 transition-colors",
              activeTab === "avis"
                ? "border-brand-orange text-brand-orange"
                : "border-transparent text-gray-500 hover:text-gray-700"
            )}
          >
            Avis ({product.reviewCount})
          </button>
        </div>

        {activeTab === "description" && (
          <div className="max-w-3xl">
            <p className="text-gray-700 font-sans leading-relaxed text-sm md:text-base">
              {product.description}
            </p>
          </div>
        )}

        {activeTab === "avis" && (
          <div className="max-w-3xl space-y-4">
            {/* Ratings summary */}
            <div className="bg-gray-50 rounded-xl p-4 flex items-center gap-6 mb-6">
              <div className="text-center">
                <p className="font-display text-5xl font-extrabold text-gray-900">
                  {product.avgRating.toFixed(1)}
                </p>
                <div className="flex items-center justify-center gap-0.5 my-1">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star
                      key={i}
                      size={16}
                      className={cn(
                        i < Math.round(product.avgRating)
                          ? "fill-yellow-400 text-yellow-400"
                          : "fill-gray-200 text-gray-200"
                      )}
                    />
                  ))}
                </div>
                <p className="text-xs text-gray-400 font-sans">
                  {product.reviewCount} avis
                </p>
              </div>
            </div>

            {!product.reviews || product.reviews.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-sm text-gray-400 font-sans mb-1">Aucun avis pour ce produit pour le moment.</p>
                <p className="text-xs text-gray-400 font-sans">Soyez le premier à laisser un avis !</p>
              </div>
            ) : (
              product.reviews.map((review) => (
                <div
                  key={review.id}
                  className="bg-white border border-gray-100 rounded-xl p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-brand-orange flex items-center justify-center text-white font-bold text-sm font-display flex-shrink-0">
                        {review.user.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-800 font-sans">
                          {review.user.name}
                        </p>
                        {review.verified && (
                          <p className="text-xs text-brand-cash font-sans flex items-center gap-1">
                            <CheckCircle size={10} />
                            Achat vérifié
                          </p>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-gray-400 font-sans flex-shrink-0">
                      {new Date(review.createdAt).toLocaleDateString("fr-CI", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }, (_, i) => (
                      <Star
                        key={i}
                        size={13}
                        className={cn(
                          i < review.rating
                            ? "fill-yellow-400 text-yellow-400"
                            : "fill-gray-200 text-gray-200"
                        )}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-gray-600 font-sans leading-relaxed">
                    {review.comment}
                  </p>
                  {review.reply && (
                    <div className="bg-gray-50 rounded-lg px-3 py-2 ml-4 border-l-2 border-brand-orange">
                      <p className="text-xs font-semibold text-gray-700 font-sans mb-0.5">
                        Réponse du vendeur
                      </p>
                      <p className="text-sm text-gray-600 font-sans leading-relaxed">
                        {review.reply}
                      </p>
                    </div>
                  )}
                </div>
              ))
            )}

            {/* ---- Leave a review form ---- */}
            <div className="mt-8 border-t border-gray-100 pt-8">
              <h3 className="font-display text-lg font-bold text-gray-900 mb-5">
                Laisser un avis
              </h3>

              {reviewSubmitted ? (
                <div className="flex flex-col items-center gap-3 py-8 text-center bg-green-50 border border-green-100 rounded-xl">
                  <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center">
                    <CheckCircle size={28} className="text-green-600" />
                  </div>
                  <p className="font-display font-bold text-gray-900">Merci pour votre avis !</p>
                  <p className="text-sm text-gray-500">Il sera publié après vérification.</p>
                  <button
                    onClick={() => { setReviewSubmitted(false); setReviewRating(0); setReviewComment(""); setReviewName(""); }}
                    className="text-sm text-brand-orange font-semibold hover:underline"
                  >
                    Laisser un autre avis
                  </button>
                </div>
              ) : (
                <form onSubmit={handleReviewSubmit} noValidate className="space-y-5">
                  {/* Star picker */}
                  <div>
                    <p className="text-sm font-semibold text-gray-700 font-sans mb-2">
                      Note <span className="text-red-500">*</span>
                    </p>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }, (_, i) => i + 1).map((star) => (
                        <button
                          key={star}
                          type="button"
                          aria-label={`${star} étoile${star > 1 ? "s" : ""}`}
                          onClick={() => { setReviewRating(star); if (reviewErrors.rating) setReviewErrors((p) => ({ ...p, rating: undefined })); }}
                          onMouseEnter={() => setReviewHover(star)}
                          onMouseLeave={() => setReviewHover(0)}
                          className="p-0.5 transition-transform hover:scale-110"
                        >
                          <Star
                            size={28}
                            className={cn(
                              "transition-colors",
                              star <= (reviewHover || reviewRating)
                                ? "fill-yellow-400 text-yellow-400"
                                : "fill-gray-200 text-gray-200"
                            )}
                          />
                        </button>
                      ))}
                      {(reviewHover || reviewRating) > 0 && (
                        <span className="text-xs text-gray-400 font-sans ml-2">
                          {["", "Très mauvais", "Mauvais", "Correct", "Bon", "Excellent"][reviewHover || reviewRating]}
                        </span>
                      )}
                    </div>
                    {reviewErrors.rating && (
                      <p className="text-xs text-red-500 mt-1 font-sans">{reviewErrors.rating}</p>
                    )}
                  </div>

                  {/* Name (only if not logged in) */}
                  {!user && (
                    <FormField label="Votre prénom" error={reviewErrors.name} required htmlFor="review-name">
                      <input
                        id="review-name"
                        value={reviewName}
                        onChange={(e) => { setReviewName(e.target.value); if (reviewErrors.name) setReviewErrors((p) => ({ ...p, name: undefined })); }}
                        placeholder="Kouamé"
                        autoComplete="given-name"
                        className={inputCls(reviewErrors.name)}
                      />
                    </FormField>
                  )}

                  {/* Comment */}
                  <FormField
                    label="Votre commentaire"
                    error={reviewErrors.comment}
                    hint={!reviewErrors.comment ? `${reviewComment.length} / 10 min` : undefined}
                    required
                    htmlFor="review-comment"
                  >
                    <textarea
                      id="review-comment"
                      value={reviewComment}
                      onChange={(e) => { setReviewComment(e.target.value); if (reviewErrors.comment) setReviewErrors((p) => ({ ...p, comment: undefined })); }}
                      rows={4}
                      placeholder="Partagez votre expérience avec ce produit..."
                      className={textareaCls(reviewErrors.comment)}
                    />
                  </FormField>

                  <Button type="submit" variant="primary" size="md" loading={reviewLoading} className="w-full sm:w-auto">
                    <Star size={16} />
                    Publier mon avis
                  </Button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Sticky mobile CTA */}
      {stockStatus !== "rupture" && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 px-4 py-3 flex items-center gap-3 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-gray-900 font-display truncate">{product.name}</p>
            <p className="text-brand-orange font-extrabold font-display text-base leading-tight">
              {formatFCFA(product.price * quantity)}
            </p>
          </div>
          <button
            onClick={handleAddToCart}
            aria-label="Ajouter au panier"
            className={cn(
              "flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-sm font-display transition-all flex-shrink-0",
              addedToCart
                ? "bg-brand-cash text-white"
                : "bg-brand-navy text-white hover:bg-brand-forest active:scale-95"
            )}
          >
            {addedToCart ? (
              <><CheckCircle size={18} />Ajouté !</>
            ) : (
              <><ShoppingCart size={18} />Commander</>
            )}
          </button>
        </div>
      )}

      {/* Similar products */}
      {similar.length > 0 && (
        <div className="border-t border-gray-100 pt-10">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-display text-xl md:text-2xl font-extrabold text-gray-900">
                Vous aimerez aussi
              </h2>
              <p className="text-sm text-gray-400 font-sans mt-0.5">
                D'autres produits de la même catégorie
              </p>
            </div>
            <Link
              href={`/categories/${product.category.slug}`}
              className="hidden sm:flex items-center gap-1 text-sm text-brand-orange font-semibold hover:underline flex-shrink-0"
            >
              Voir tout
              <ChevronRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {similar.map((p) => (
              <div key={p.id}>
                <ProductCard product={p} />
              </div>
            ))}
          </div>
          <div className="mt-5 sm:hidden text-center">
            <Link
              href={`/categories/${product.category.slug}`}
              className="inline-flex items-center gap-1 text-sm text-brand-orange font-semibold hover:underline"
            >
              Voir toute la catégorie
              <ChevronRight size={14} />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
