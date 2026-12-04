"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ShoppingCart,
  Trash2,
  Minus,
  Plus,
  Package,
  Tag,
  ChevronRight,
} from "@/lib/icons";
import { useCartStore } from "@/store/cart";
import { formatFCFA } from "@/lib/utils";
import Button from "@/components/ui/Button";

export default function PanierPage() {
  const items = useCartStore((s) => s.items);
  const removeItem = useCartStore((s) => s.removeItem);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const applyCoupon = useCartStore((s) => s.applyCoupon);
  const subtotal = useCartStore((s) => s.subtotal());
  const shipping = useCartStore((s) => s.shipping());
  const discount = useCartStore((s) => s.discount);
  const total = useCartStore((s) => s.total());
  const couponCode = useCartStore((s) => s.couponCode);

  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState("");
  const [couponSuccess, setCouponSuccess] = useState("");
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const handleApplyCoupon = () => {
    if (!couponInput.trim()) return;
    const ok = applyCoupon(couponInput.trim());
    if (ok) {
      setCouponSuccess("Code promo appliqué !");
      setCouponError("");
    } else {
      setCouponError("Code invalide ou expiré.");
      setCouponSuccess("");
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 flex flex-col items-center gap-6 text-center">
        <ShoppingCart size={64} className="text-gray-200" aria-hidden="true" />
        <div>
          <h1 className="font-display text-2xl font-extrabold text-gray-800 mb-2">
            Votre panier est vide
          </h1>
          <p className="text-gray-500 font-sans text-sm">
            Ajoutez des produits pour commencer vos achats.
          </p>
        </div>
        <Link href="/">
          <Button variant="primary" size="lg">
            Continuer mes achats
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="font-display text-2xl font-extrabold text-gray-900 mb-6">
        Mon Panier{" "}
        <span className="text-gray-400 font-sans text-lg font-normal">
          ({items.reduce((s, i) => s + i.quantity, 0)} article{items.reduce((s, i) => s + i.quantity, 0) !== 1 ? "s" : ""})
        </span>
      </h1>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Left — articles */}
        <div className="flex-1 space-y-4">
          {items.map((item) => {
            const { product, quantity } = item;
            const hasImg = !imgErrors[product.id] && product.images[0];

            return (
              <div
                key={product.id}
                className="bg-white border border-gray-100 rounded-xl p-4 flex gap-4 shadow-sm"
              >
                {/* Image */}
                <div className="flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center">
                  {hasImg ? (
                    <Image
                      src={product.images[0]}
                      alt={product.name}
                      width={80}
                      height={80}
                      className="w-full h-full object-cover"
                      onError={() =>
                        setImgErrors((e) => ({ ...e, [product.id]: true }))
                      }
                    />
                  ) : (
                    <Package size={32} className="text-gray-300" />
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-400 font-sans">{product.brand}</p>
                  <Link href={`/produit/${product.slug}`}>
                    <p className="font-semibold text-sm text-gray-800 line-clamp-2 hover:text-brand-orange transition-colors">
                      {product.name}
                    </p>
                  </Link>
                  <p className="font-display font-bold text-brand-orange mt-1">
                    {formatFCFA(product.price)}
                  </p>
                </div>

                {/* Qty + delete */}
                <div className="flex flex-col items-end gap-2 flex-shrink-0">
                  <button
                    onClick={() => removeItem(product.id)}
                    aria-label={`Supprimer ${product.name}`}
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>

                  <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                    <button
                      onClick={() => updateQuantity(product.id, quantity - 1)}
                      aria-label="Diminuer la quantité"
                      className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 transition-colors text-gray-600"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="w-8 text-center text-sm font-bold font-display">
                      {quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(product.id, quantity + 1)}
                      aria-label="Augmenter la quantité"
                      disabled={quantity >= product.stock}
                      className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 transition-colors text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <p className="text-xs text-gray-400 font-sans whitespace-nowrap">
                    Total : {formatFCFA(product.price * quantity)}
                  </p>
                </div>
              </div>
            );
          })}

          {/* Coupon */}
          <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
            <p className="font-display font-bold text-sm text-gray-700 mb-3 flex items-center gap-2">
              <Tag size={16} />
              Code promo
            </p>
            {couponCode ? (
              <div className="text-sm text-brand-cash font-semibold">
                Code <span className="font-bold">{couponCode}</span> appliqué — {formatFCFA(discount)} de réduction
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="BIENVENUECI"
                  className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm font-sans focus:outline-none focus:border-brand-orange"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleApplyCoupon}
                >
                  Appliquer
                </Button>
              </div>
            )}
            {couponError && (
              <p className="text-xs text-red-500 mt-1 font-sans">{couponError}</p>
            )}
            {couponSuccess && (
              <p className="text-xs text-brand-cash mt-1 font-sans">{couponSuccess}</p>
            )}
          </div>
        </div>

        {/* Right — recap */}
        <div className="lg:w-80 xl:w-96">
          <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-sm sticky top-24 space-y-4">
            <h2 className="font-display text-lg font-extrabold text-gray-900">
              Récapitulatif
            </h2>

            <div className="space-y-2 text-sm font-sans">
              <div className="flex justify-between text-gray-600">
                <span>Sous-total</span>
                <span className="font-semibold">{formatFCFA(subtotal)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Frais de livraison</span>
                <span className={shipping === 0 ? "text-brand-cash font-semibold" : "font-semibold"}>
                  {shipping === 0 ? "Gratuit" : formatFCFA(shipping)}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-brand-cash">
                  <span>Réduction</span>
                  <span className="font-semibold">-{formatFCFA(discount)}</span>
                </div>
              )}
              {subtotal < 5000 && shipping > 0 && (
                <p className="text-xs text-gray-400">
                  Livraison gratuite à partir de {formatFCFA(5000)}
                </p>
              )}
            </div>

            <div className="border-t border-gray-100 pt-3 flex justify-between items-center">
              <span className="font-display font-extrabold text-base text-gray-900">
                Total
              </span>
              <span className="font-display font-extrabold text-xl text-gray-900">
                {formatFCFA(total)}
              </span>
            </div>

            {/* Cash badge */}
            <div className="bg-[#E8F5E9] rounded-lg px-3 py-2 flex items-center justify-center">
              <span className="text-[#1B5E20] font-bold text-sm">
                💵 Paiement Cash à la Livraison
              </span>
            </div>

            <p className="text-xs text-gray-400 text-center font-sans">
              Le livreur encaisse le montant exact
            </p>

            <Link href="/checkout" className="block">
              <Button variant="primary" size="lg" className="w-full">
                Commander
                <ChevronRight size={16} />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
