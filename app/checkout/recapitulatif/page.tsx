"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  ChevronLeft,
  Package,
  MapPin,
  Truck,
  AlertTriangle,
} from "@/lib/icons";
import { useCartStore } from "@/store/cart";
import { useAuthStore } from "@/store/auth";
import { cartApi, ordersApi } from "@/lib/api";
import { formatFCFA, cn } from "@/lib/utils";
import Button from "@/components/ui/Button";

interface SavedAddress {
  addressId: string;
  label: string;
  commune: string;
  quartier: string;
  phone: string;
  instructions?: string;
}

interface SavedShipping {
  shippingMode: string;
  label: string;
  delay: string;
  price: number;
}

interface OrderResponse {
  id: string;
  total: number;
  status: string;
}

function OrderStepHeader({ step }: { step: number }) {
  const steps = [
    { num: 1, label: "Adresse" },
    { num: 2, label: "Livraison" },
    { num: 3, label: "Récapitulatif" },
  ];
  return (
    <div className="flex items-center justify-center gap-0 mb-8">
      {steps.map((s, i) => (
        <div key={s.num} className="flex items-center">
          <div className="flex items-center gap-1.5">
            <div
              className={
                s.num === step
                  ? "w-7 h-7 rounded-full bg-brand-orange text-white text-xs font-bold flex items-center justify-center"
                  : s.num < step
                  ? "w-7 h-7 rounded-full bg-brand-cash text-white text-xs font-bold flex items-center justify-center"
                  : "w-7 h-7 rounded-full bg-gray-200 text-gray-400 text-xs font-bold flex items-center justify-center"
              }
            >
              {s.num}
            </div>
            <span
              className={
                s.num === step
                  ? "text-xs font-bold text-brand-orange hidden sm:block"
                  : s.num < step
                  ? "text-xs font-semibold text-brand-cash hidden sm:block"
                  : "text-xs text-gray-400 hidden sm:block"
              }
            >
              {s.label}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div
              className={
                s.num < step
                  ? "w-8 md:w-16 h-0.5 mx-2 bg-brand-cash"
                  : "w-8 md:w-16 h-0.5 mx-2 bg-gray-200"
              }
            />
          )}
        </div>
      ))}
    </div>
  );
}

export default function CheckoutRecapPage() {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore((s) => s.subtotal());
  const discount = useCartStore((s) => s.discount);
  const couponCode = useCartStore((s) => s.couponCode);
  const clearCart = useCartStore((s) => s.clearCart);
  const token = useAuthStore((s) => s.token);

  const [address, setAddress] = useState<SavedAddress | null>(null);
  const [shipping, setShipping] = useState<SavedShipping | null>(null);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    const savedAddress = sessionStorage.getItem("checkout-address");
    const savedShipping = sessionStorage.getItem("checkout-shipping");
    if (!savedAddress || !savedShipping) {
      router.push("/checkout");
      return;
    }
    setAddress(JSON.parse(savedAddress));
    setShipping(JSON.parse(savedShipping));
  }, [router]);

  const shippingPrice = shipping?.price ?? 1500;
  const total = subtotal + shippingPrice - discount;

  const handleConfirm = async () => {
    if (!address || !shipping) return;
    if (!token) {
      setApiError("Session expirée. Veuillez vous reconnecter.");
      return;
    }

    setLoading(true);
    setApiError("");
    try {
      await cartApi.clear(token);
      for (const item of items) {
        await cartApi.add(token, item.product.id, item.quantity);
      }

      const order = (await ordersApi.create(token, {
        addressId: address.addressId,
        shippingMode: shipping.shippingMode,
        couponCode: couponCode || undefined,
      })) as OrderResponse;

      sessionStorage.setItem(
        "checkout-order",
        JSON.stringify({ id: order.id, total: order.total, status: order.status })
      );
      clearCart();
      router.push("/checkout/confirmation");
    } catch (err) {
      setApiError(
        err instanceof Error ? err.message : "Une erreur est survenue. Veuillez réessayer."
      );
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0 && !loading) {
    router.push("/");
    return null;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <OrderStepHeader step={3} />

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Left — Summary details */}
        <div className="flex-1 space-y-4">
          {/* Address recap */}
          {address && (
            <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <MapPin size={16} className="text-brand-orange" />
                  <h2 className="font-display font-bold text-sm text-gray-900">
                    Adresse de livraison
                  </h2>
                </div>
                <button
                  onClick={() => router.push("/checkout")}
                  className="text-xs text-brand-orange font-semibold font-sans hover:underline"
                >
                  Modifier
                </button>
              </div>
              <div className="text-sm font-sans text-gray-700 space-y-0.5">
                <p className="font-semibold">{address.label}</p>
                <p className="text-gray-500">{address.phone}</p>
                <p>
                  {address.quartier}, {address.commune}
                </p>
                {address.instructions && (
                  <p className="text-gray-400 italic">{address.instructions}</p>
                )}
              </div>
            </div>
          )}

          {/* Shipping recap */}
          {shipping && (
            <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Truck size={16} className="text-brand-orange" />
                  <h2 className="font-display font-bold text-sm text-gray-900">
                    Mode de livraison
                  </h2>
                </div>
                <button
                  onClick={() => router.push("/checkout/livraison")}
                  className="text-xs text-brand-orange font-semibold font-sans hover:underline"
                >
                  Modifier
                </button>
              </div>
              <div className="text-sm font-sans">
                <p className="font-semibold text-gray-800">{shipping.label}</p>
                <p className="text-gray-500">{shipping.delay}</p>
                <p className="font-bold text-gray-900 mt-1">
                  {shipping.price === 0 ? (
                    <span className="text-brand-cash">Gratuit</span>
                  ) : (
                    formatFCFA(shipping.price)
                  )}
                </p>
              </div>
            </div>
          )}

          {/* Articles */}
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
            <h2 className="font-display font-bold text-sm text-gray-900 mb-4">
              Articles ({items.reduce((s, i) => s + i.quantity, 0)})
            </h2>
            <div className="space-y-3">
              {items.map((item) => {
                const hasImg = !imgErrors[item.product.id] && item.product.images[0];
                return (
                  <div
                    key={item.product.id}
                    className="flex items-center gap-3"
                  >
                    <div className="w-14 h-14 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
                      {hasImg ? (
                        <Image
                          src={item.product.images[0]}
                          alt={item.product.name}
                          width={56}
                          height={56}
                          className="w-full h-full object-cover"
                          onError={() =>
                            setImgErrors((e) => ({ ...e, [item.product.id]: true }))
                          }
                        />
                      ) : (
                        <Package size={24} className="text-gray-300" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-800 line-clamp-1 font-sans">
                        {item.product.name}
                      </p>
                      <p className="text-xs text-gray-400 font-sans">
                        Qté : {item.quantity}
                      </p>
                    </div>
                    <p className="font-display font-bold text-sm text-gray-900 flex-shrink-0">
                      {formatFCFA(item.product.price * item.quantity)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right — Cash summary */}
        <div className="lg:w-80 xl:w-96">
          <div className="sticky top-24 space-y-4">
            {/* Price breakdown */}
            <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm space-y-3">
              <h2 className="font-display font-extrabold text-gray-900">
                Récapitulatif
              </h2>

              <div className="space-y-2 text-sm font-sans">
                <div className="flex justify-between text-gray-500">
                  <span>Sous-total</span>
                  <span className="font-semibold">{formatFCFA(subtotal)}</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>Livraison</span>
                  <span className={cn("font-semibold", shippingPrice === 0 && "text-brand-cash")}>
                    {shippingPrice === 0 ? "Gratuit" : formatFCFA(shippingPrice)}
                  </span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-brand-cash">
                    <span>Réduction</span>
                    <span className="font-semibold">-{formatFCFA(discount)}</span>
                  </div>
                )}
              </div>

              <div className="border-t-2 border-gray-100 pt-3 flex justify-between items-center">
                <span className="font-display font-extrabold text-lg text-gray-900">
                  Total
                </span>
                <span className="font-display font-extrabold text-2xl text-gray-900">
                  {formatFCFA(total)}
                </span>
              </div>

              <p className="text-xs text-gray-400 text-center font-sans">
                À payer au livreur en espèces
              </p>
            </div>

            {/* Cash card */}
            <div className="bg-brand-cash rounded-2xl p-5 text-white space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-2xl">💵</span>
                <h3 className="font-display font-extrabold text-lg">
                  Paiement Cash à la Livraison
                </h3>
              </div>
              <p className="text-sm font-sans text-green-100 leading-relaxed">
                Vous paierez{" "}
                <span className="font-bold text-white text-base">
                  {formatFCFA(total)}
                </span>{" "}
                en espèces directement au livreur lors de la réception de votre commande.
              </p>
              <div className="bg-white/10 rounded-xl p-3">
                <p className="text-sm font-semibold text-center">
                  Préparez le montant exact
                </p>
                <p className="text-xs text-green-200 text-center mt-0.5">
                  Le livreur ne rend pas la monnaie
                </p>
              </div>
            </div>

            {/* Warning */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-start gap-2">
              <AlertTriangle size={16} className="text-yellow-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-yellow-800 font-sans leading-relaxed">
                Préparez{" "}
                <span className="font-bold">{formatFCFA(total)}</span> exactement.
                Le livreur n'a pas toujours de monnaie.
              </p>
            </div>

            {apiError && (
              <p className="text-sm text-red-500 font-sans text-center">{apiError}</p>
            )}

            {/* Confirm button */}
            <Button
              variant="primary"
              size="lg"
              onClick={handleConfirm}
              loading={loading}
              className="w-full"
            >
              {loading ? "Confirmation en cours..." : "Confirmer ma commande"}
            </Button>

            <button
              onClick={() => router.push("/checkout/livraison")}
              className="w-full flex items-center justify-center gap-1 text-sm text-gray-400 hover:text-gray-600 font-sans transition-colors"
            >
              <ChevronLeft size={14} />
              Retour à la livraison
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
