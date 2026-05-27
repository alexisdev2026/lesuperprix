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
} from "lucide-react";
import { Product, Review } from "@/types";
import { useCartStore } from "@/store/cart";
import { useWishlistStore } from "@/store/wishlist";
import { formatFCFA, formatCountdown, cn } from "@/lib/utils";
import StarRating from "@/components/ui/StarRating";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import ProductCard from "@/components/product/ProductCard";

interface Props {
  product: Product;
  similar: Product[];
}

const STATIC_REVIEWS: Review[] = [
  {
    id: "r1",
    userId: "u1",
    userName: "Kouamé Ambroise",
    rating: 5,
    comment: "Excellent produit, livraison rapide ! Le livreur était ponctuel et j'ai pu payer cash sans problème.",
    createdAt: "2025-05-10T14:30:00Z",
    verified: true,
  },
  {
    id: "r2",
    userId: "u2",
    userName: "Akissi Brou",
    rating: 4,
    comment: "Très bon rapport qualité-prix. Conforme à la description. Je recommande.",
    createdAt: "2025-05-02T09:15:00Z",
    verified: true,
  },
  {
    id: "r3",
    userId: "u3",
    userName: "Drissa Coulibaly",
    rating: 4,
    comment: "Produit de bonne qualité. La livraison à Yopougon s'est bien passée. Merci Ofonanci !",
    createdAt: "2025-04-20T17:00:00Z",
    verified: false,
  },
];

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

  const badgeVariant = product.isFlashSale ? "FLASH" : product.badge ?? undefined;

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1 text-xs text-gray-400 font-sans mb-6">
        <Link href="/" className="hover:text-brand-orange transition-colors">
          Accueil
        </Link>
        <ChevronRight size={12} />
        <Link href={`/categories/${product.category.toLowerCase()}`} className="hover:text-brand-orange transition-colors">
          {product.category}
        </Link>
        <ChevronRight size={12} />
        <span className="text-gray-600 line-clamp-1">{product.name}</span>
      </nav>

      {/* Main grid */}
      <div className="flex flex-col lg:flex-row gap-8 mb-12">
        {/* LEFT — Images */}
        <div className="lg:w-[45%] space-y-3">
          {/* Main image */}
          <div className="relative rounded-xl overflow-hidden bg-gray-50 border border-gray-100 aspect-square flex items-center justify-center">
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
            <div className="flex gap-2">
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
            <span>{product.category}</span>
          </div>

          {/* Name */}
          <h1 className="font-display text-2xl md:text-3xl font-bold text-gray-900 leading-tight">
            {product.name}
          </h1>

          {/* Rating + stats */}
          <div className="flex items-center gap-3 flex-wrap">
            <StarRating rating={product.rating} count={product.reviewCount} size="md" />
            <span className="text-xs text-gray-400 font-sans">
              {product.soldCount.toLocaleString("fr-CI")} vendus
            </span>
          </div>

          {/* Flash sale banner */}
          {product.isFlashSale && countdown && countdown !== "Terminé" && (
            <div className="bg-brand-orange text-white rounded-lg px-4 py-2.5 flex items-center justify-between">
              <span className="font-semibold text-sm">
                Vente Flash
              </span>
              <span className="font-display font-bold text-sm">
                Se termine dans {countdown}
              </span>
            </div>
          )}

          {/* Price */}
          <div className="space-y-1">
            <div className="flex items-baseline gap-3 flex-wrap">
              <span className="font-display text-3xl font-extrabold text-gray-900">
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

          {/* Stock status */}
          <div className="flex items-center gap-2">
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
                <CheckCircle size={16} className="text-orange-500" />
                <span className="text-sm font-semibold text-orange-500 font-sans">
                  Stock limité — plus que {product.stock} !
                </span>
              </>
            )}
            {stockStatus === "rupture" && (
              <span className="text-sm font-semibold text-red-500 font-sans">
                Rupture de stock
              </span>
            )}
          </div>

          {/* Quantity selector */}
          {stockStatus !== "rupture" && (
            <div className="space-y-2">
              <p className="text-sm font-semibold text-gray-700 font-sans">Quantité</p>
              <div className="flex items-center gap-3">
                <div className="flex items-center border-2 border-gray-200 rounded-lg overflow-hidden">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    aria-label="Diminuer la quantité"
                    className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 transition-colors text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed"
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
                    className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 transition-colors text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed"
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
                : "bg-brand-orange text-white hover:bg-orange-600 active:bg-orange-700"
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
            <div className="border border-gray-100 rounded-xl overflow-hidden">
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
                  {product.rating.toFixed(1)}
                </p>
                <div className="flex items-center justify-center gap-0.5 my-1">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star
                      key={i}
                      size={16}
                      className={cn(
                        i < Math.round(product.rating)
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

            {STATIC_REVIEWS.map((review) => (
              <div
                key={review.id}
                className="bg-white border border-gray-100 rounded-xl p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-brand-orange flex items-center justify-center text-white font-bold text-sm font-display flex-shrink-0">
                      {review.userName.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-800 font-sans">
                        {review.userName}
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
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Similar products */}
      {similar.length > 0 && (
        <div>
          <h2 className="font-display text-xl font-extrabold text-gray-900 mb-4">
            Vous aimerez aussi
          </h2>
          <div className="flex gap-4 overflow-x-auto pb-3 -mx-4 px-4 md:grid md:grid-cols-4 md:overflow-visible md:mx-0 md:px-0">
            {similar.map((p) => (
              <div key={p.id} className="flex-shrink-0 w-48 md:w-auto">
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
