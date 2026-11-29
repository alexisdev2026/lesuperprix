"use client";

import { useState, useEffect, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, ChevronLeft, Truck, Zap, CheckCircle } from "@/lib/icons";
import { useCartStore } from "@/store/cart";
import { formatFCFA, cn } from "@/lib/utils";
import Button from "@/components/ui/Button";

interface ShippingOption {
  id: string;
  label: string;
  delay: string;
  price: number;
  description: string;
  icon: ReactNode;
}

interface ShippingZone {
  label: string;
  standardPrice: number;
  standardDelay: string;
  hasExpress: boolean;
  expressPrice?: number;
  expressDelay?: string;
  freeThreshold: number | null;
}

const ZONES: Record<string, ShippingZone> = {
  Abobo:        { label: "Abidjan",      standardPrice: 1500, standardDelay: "2-3 jours ouvrés", hasExpress: true,  expressPrice: 3500, expressDelay: "Aujourd'hui si commande avant 14h", freeThreshold: 5000 },
  Adjamé:       { label: "Abidjan",      standardPrice: 1500, standardDelay: "2-3 jours ouvrés", hasExpress: true,  expressPrice: 3500, expressDelay: "Aujourd'hui si commande avant 14h", freeThreshold: 5000 },
  Attécoubé:    { label: "Abidjan",      standardPrice: 1500, standardDelay: "2-3 jours ouvrés", hasExpress: true,  expressPrice: 3500, expressDelay: "Aujourd'hui si commande avant 14h", freeThreshold: 5000 },
  Cocody:       { label: "Abidjan",      standardPrice: 1500, standardDelay: "2-3 jours ouvrés", hasExpress: true,  expressPrice: 3500, expressDelay: "Aujourd'hui si commande avant 14h", freeThreshold: 5000 },
  Koumassi:     { label: "Abidjan",      standardPrice: 1500, standardDelay: "2-3 jours ouvrés", hasExpress: true,  expressPrice: 3500, expressDelay: "Aujourd'hui si commande avant 14h", freeThreshold: 5000 },
  Marcory:      { label: "Abidjan",      standardPrice: 1500, standardDelay: "2-3 jours ouvrés", hasExpress: true,  expressPrice: 3500, expressDelay: "Aujourd'hui si commande avant 14h", freeThreshold: 5000 },
  Plateau:      { label: "Abidjan",      standardPrice: 1500, standardDelay: "2-3 jours ouvrés", hasExpress: true,  expressPrice: 3500, expressDelay: "Aujourd'hui si commande avant 14h", freeThreshold: 5000 },
  "Port-Bouët": { label: "Abidjan",      standardPrice: 1500, standardDelay: "2-3 jours ouvrés", hasExpress: true,  expressPrice: 3500, expressDelay: "Aujourd'hui si commande avant 14h", freeThreshold: 5000 },
  Treichville:  { label: "Abidjan",      standardPrice: 1500, standardDelay: "2-3 jours ouvrés", hasExpress: true,  expressPrice: 3500, expressDelay: "Aujourd'hui si commande avant 14h", freeThreshold: 5000 },
  Yopougon:     { label: "Abidjan",      standardPrice: 1500, standardDelay: "2-3 jours ouvrés", hasExpress: true,  expressPrice: 3500, expressDelay: "Aujourd'hui si commande avant 14h", freeThreshold: 5000 },
  Yamoussoukro: { label: "Yamoussoukro", standardPrice: 2500, standardDelay: "3-4 jours ouvrés", hasExpress: false, freeThreshold: null },
  "San-Pédro":  { label: "San-Pédro",    standardPrice: 3000, standardDelay: "4-5 jours ouvrés", hasExpress: false, freeThreshold: null },
  Bouaké:       { label: "Bouaké",       standardPrice: 3500, standardDelay: "4-5 jours ouvrés", hasExpress: false, freeThreshold: null },
  Daloa:        { label: "Daloa",        standardPrice: 3500, standardDelay: "4-5 jours ouvrés", hasExpress: false, freeThreshold: null },
  Korhogo:      { label: "Korhogo",      standardPrice: 5000, standardDelay: "5-7 jours ouvrés", hasExpress: false, freeThreshold: null },
};

const DEFAULT_ZONE: ShippingZone = {
  label: "Autre ville",
  standardPrice: 3500,
  standardDelay: "4-6 jours ouvrés",
  hasExpress: false,
  freeThreshold: null,
};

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
                  ? "w-7 h-7 rounded-full bg-brand-navy text-white text-xs font-bold flex items-center justify-center"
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
                  ? "text-xs font-bold text-brand-navy hidden sm:block"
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

export default function CheckoutLivraisonPage() {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore((s) => s.subtotal());
  const discount = useCartStore((s) => s.discount);
  const itemCount = useCartStore((s) => s.itemCount());

  const [commune, setCommune] = useState<string>("");
  const [selectedId, setSelectedId] = useState<string>("STANDARD");

  useEffect(() => {
    try {
      const data = sessionStorage.getItem("checkout-address");
      if (data) {
        const addr = JSON.parse(data) as { commune?: string };
        setCommune(addr.commune ?? "");
      }
    } catch {}
  }, []);

  const zone = ZONES[commune] ?? DEFAULT_ZONE;
  const isFreeShipping = zone.freeThreshold !== null && subtotal >= zone.freeThreshold;

  const shippingOptions: ShippingOption[] = [
    {
      id: "STANDARD",
      label: "Livraison Standard",
      delay: zone.standardDelay,
      price: zone.standardPrice,
      description: zone.label,
      icon: <Truck size={22} />,
    },
    ...(zone.hasExpress
      ? [
          {
            id: "EXPRESS",
            label: "Livraison Express",
            delay: zone.expressDelay ?? "",
            price: zone.expressPrice ?? 3500,
            description: "Abidjan uniquement",
            icon: <Zap size={22} />,
          },
        ]
      : []),
  ];

  // Si Express était sélectionné et que la zone n'en a pas, on reset
  useEffect(() => {
    if (!zone.hasExpress && selectedId === "EXPRESS") {
      setSelectedId("STANDARD");
    }
  }, [zone.hasExpress, selectedId]);

  const selectedOption =
    shippingOptions.find((o) => o.id === selectedId) ?? shippingOptions[0];

  const shippingPrice =
    isFreeShipping && selectedOption.id === "STANDARD"
      ? 0
      : selectedOption.price;

  const total = subtotal + shippingPrice - discount;

  const handleContinue = () => {
    sessionStorage.setItem(
      "checkout-shipping",
      JSON.stringify({
        shippingMode: selectedOption.id,
        label: selectedOption.label,
        delay: selectedOption.delay,
        price: shippingPrice,
      })
    );
    router.push("/checkout/recapitulatif");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <OrderStepHeader step={2} />

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Left — Shipping options */}
        <div className="flex-1">
          <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-6">
              <Truck size={20} className="text-brand-navy" />
              <h1 className="font-display text-xl font-extrabold text-gray-900">
                Mode de livraison
              </h1>
            </div>

            {/* Bandeau livraison gratuite */}
            {isFreeShipping && (
              <div className="mb-5 bg-[#E8F5E9] border border-[#A5D6A7] rounded-lg px-4 py-2.5 flex items-center gap-2">
                <CheckCircle size={16} className="text-brand-cash flex-shrink-0" />
                <p className="text-sm font-semibold text-brand-cash font-sans">
                  Livraison standard gratuite — commande ≥{" "}
                  {formatFCFA(zone.freeThreshold!)}
                </p>
              </div>
            )}

            {/* Info zone de livraison */}
            {commune && (
              <div className="mb-5 bg-blue-50 border border-blue-100 rounded-lg px-4 py-2.5 flex items-center gap-2">
                <Truck size={16} className="text-blue-500 flex-shrink-0" />
                <p className="text-sm font-semibold text-blue-700 font-sans">
                  Livraison vers <strong>{commune}</strong> —{" "}
                  {formatFCFA(zone.standardPrice)} (Standard)
                </p>
              </div>
            )}

            <div className="space-y-3">
              {shippingOptions.map((option) => {
                const effectivePrice =
                  isFreeShipping && option.id === "STANDARD" ? 0 : option.price;
                const isSelected = selectedId === option.id;
                return (
                  <button
                    key={option.id}
                    onClick={() => setSelectedId(option.id)}
                    aria-label={`Choisir ${option.label}`}
                    className={cn(
                      "w-full text-left border-2 rounded-xl p-4 transition-all duration-150",
                      isSelected
                        ? "border-brand-navy bg-brand-navy/5"
                        : "border-gray-100 hover:border-gray-300 bg-white"
                    )}
                  >
                    <div className="flex items-start gap-4">
                      {/* Radio indicator */}
                      <div className="mt-0.5 flex-shrink-0">
                        <div
                          className={cn(
                            "w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors",
                            isSelected ? "border-brand-navy" : "border-gray-300"
                          )}
                        >
                          {isSelected && (
                            <div className="w-2.5 h-2.5 rounded-full bg-brand-navy" />
                          )}
                        </div>
                      </div>

                      {/* Icon + info */}
                      <div
                        className={cn(
                          "flex-shrink-0 p-2 rounded-lg transition-colors",
                          isSelected
                            ? "text-brand-navy bg-brand-navy/10"
                            : "text-gray-400 bg-gray-100"
                        )}
                      >
                        {option.icon}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <p
                            className={cn(
                              "font-semibold text-sm font-sans",
                              isSelected ? "text-brand-navy" : "text-gray-800"
                            )}
                          >
                            {option.label}
                          </p>
                          <p className="font-display font-bold text-sm text-gray-900">
                            {effectivePrice === 0 ? (
                              <span className="text-brand-cash">Gratuit</span>
                            ) : (
                              formatFCFA(effectivePrice)
                            )}
                          </p>
                        </div>
                        <p className="text-xs text-gray-500 font-sans mt-0.5">
                          {option.delay}
                        </p>
                        <p className="text-xs text-gray-400 font-sans">
                          {option.description}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-between">
              <Button
                variant="outline"
                size="lg"
                onClick={() => router.push("/checkout")}
              >
                <ChevronLeft size={16} />
                Retour
              </Button>
              <Button
                variant="primary"
                size="lg"
                onClick={handleContinue}
                className="sm:min-w-40"
              >
                Continuer
                <ChevronRight size={16} />
              </Button>
            </div>
          </div>
        </div>

        {/* Right — Mini cart recap */}
        <div className="lg:w-80 xl:w-96">
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm sticky top-24 space-y-4">
            <h2 className="font-display text-base font-extrabold text-gray-900">
              Votre commande ({itemCount} article{itemCount !== 1 ? "s" : ""})
            </h2>

            <div className="space-y-2 max-h-52 overflow-y-auto">
              {items.map((item) => (
                <div
                  key={item.product.id}
                  className="flex justify-between items-center gap-2 text-sm font-sans"
                >
                  <span className="text-gray-700 line-clamp-1 flex-1">
                    {item.product.name}{" "}
                    <span className="text-gray-400">x{item.quantity}</span>
                  </span>
                  <span className="font-semibold text-gray-800 flex-shrink-0">
                    {formatFCFA(item.product.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-100 pt-3 space-y-1.5 text-sm font-sans">
              <div className="flex justify-between text-gray-500">
                <span>Sous-total</span>
                <span className="font-semibold">{formatFCFA(subtotal)}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>{selectedOption.label}</span>
                <span
                  className={
                    shippingPrice === 0
                      ? "text-brand-cash font-semibold"
                      : "font-semibold"
                  }
                >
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

            <div className="flex justify-between items-center border-t border-gray-100 pt-3">
              <span className="font-display font-extrabold text-gray-900">Total</span>
              <span className="font-display font-extrabold text-xl text-gray-900">
                {formatFCFA(total)}
              </span>
            </div>

            <div className="bg-[#E8F5E9] rounded-lg px-3 py-2 text-center">
              <span className="text-[#1B5E20] font-bold text-xs font-sans">
                Paiement Cash a la Livraison
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
