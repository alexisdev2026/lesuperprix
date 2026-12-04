"use client";

import { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { X, ShoppingCart, Trash2, Package, Plus, Minus } from "@/lib/icons";
import { useCartStore } from "@/store/cart";
import { useUIStore } from "@/store/ui";
import { formatFCFA, cn } from "@/lib/utils";
import Button from "@/components/ui/Button";

export default function CartDrawer() {
  const { cartOpen, closeCart } = useUIStore();
  const { items, removeItem, updateQuantity, subtotal, shipping, total, itemCount } =
    useCartStore();

  const count = itemCount();

  // Fermeture sur Escape
  useEffect(() => {
    if (!cartOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [cartOpen, closeCart]);

  if (!cartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={closeCart}
        aria-hidden="true"
      />

      {/* Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Mon panier"
        className="relative z-10 w-full max-w-[400px] bg-white flex flex-col shadow-2xl animate-in slide-in-from-right duration-300"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-gray-100 flex-shrink-0">
          <h2 className="text-lg font-bold font-display text-gray-900">
            Mon Panier{" "}
            <span className="text-brand-orange">({count} article{count !== 1 ? "s" : ""})</span>
          </h2>
          <button
            onClick={closeCart}
            aria-label="Fermer le panier"
            className="p-2 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Contenu */}
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 p-8 text-center">
            <ShoppingCart size={56} className="text-gray-200" />
            <p className="text-gray-500 font-sans">Votre panier est vide</p>
            <Button variant="outline" size="sm" onClick={closeCart} className="mt-2">
              Continuer mes achats
            </Button>
          </div>
        ) : (
          <>
            {/* Liste des articles */}
            <ul className="flex-1 overflow-y-auto divide-y divide-gray-50 px-4">
              {items.map(({ product, quantity }) => (
                <li key={product.id} className="flex gap-3 py-4">
                  {/* Image */}
                  <div className="relative w-16 h-16 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100 border border-gray-100">
                    {product.images[0] ? (
                      <Image
                        src={product.images[0]}
                        alt={product.name}
                        fill
                        className="object-cover"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package size={24} className="text-gray-300" />
                      </div>
                    )}
                  </div>

                  {/* Infos */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800 font-sans line-clamp-2 leading-snug">
                      {product.name}
                    </p>
                    <p className="text-xs text-gray-400 font-sans mt-0.5">{product.brand}</p>

                    {/* Qty + prix */}
                    <div className="flex items-center justify-between mt-2">
                      {/* Controle quantite */}
                      <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5">
                        <button
                          onClick={() => updateQuantity(product.id, quantity - 1)}
                          aria-label={`Diminuer la quantite de ${product.name}`}
                          className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-white transition-colors text-gray-600"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-7 text-center text-sm font-bold font-display text-gray-800">
                          {quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(product.id, quantity + 1)}
                          aria-label={`Augmenter la quantite de ${product.name}`}
                          disabled={quantity >= product.stock}
                          className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-white transition-colors text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          <Plus size={12} />
                        </button>
                      </div>

                      <span className="text-sm font-bold font-display text-gray-900">
                        {formatFCFA(product.price * quantity)}
                      </span>
                    </div>
                  </div>

                  {/* Supprimer */}
                  <button
                    onClick={() => removeItem(product.id)}
                    aria-label={`Supprimer ${product.name} du panier`}
                    className="self-start p-1.5 text-gray-300 hover:text-red-500 transition-colors flex-shrink-0"
                  >
                    <Trash2 size={16} />
                  </button>
                </li>
              ))}
            </ul>

            {/* Pied de drawer */}
            <div className="flex-shrink-0 border-t border-gray-100 px-4 pt-4 pb-6 space-y-3">
              {/* Totaux */}
              <div className="space-y-1.5 text-sm font-sans">
                <div className="flex justify-between text-gray-600">
                  <span>Sous-total</span>
                  <span className="font-medium">{formatFCFA(subtotal())}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Livraison</span>
                  <span
                    className={cn(
                      "font-medium",
                      shipping() === 0 ? "text-green-600" : ""
                    )}
                  >
                    {shipping() === 0 ? "Gratuite" : formatFCFA(shipping())}
                  </span>
                </div>
                <div className="flex justify-between text-base font-bold text-gray-900 pt-1 border-t border-gray-100">
                  <span className="font-display">Total</span>
                  <span className="font-display">{formatFCFA(total())}</span>
                </div>
              </div>

              {/* Badge cash */}
              <div className="flex justify-center">
                <span className="bg-[#E8F5E9] text-[#1B5E20] font-bold px-3 py-1 rounded-full text-sm">
                  💵 Paiement cash à la livraison
                </span>
              </div>

              {/* CTA */}
              <div className="flex flex-col gap-2">
                <Link href="/checkout" onClick={closeCart}>
                  <Button variant="primary" size="lg" className="w-full">
                    Commander
                  </Button>
                </Link>
                <Link href="/panier" onClick={closeCart}>
                  <Button variant="outline" size="md" className="w-full">
                    Voir le panier
                  </Button>
                </Link>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
