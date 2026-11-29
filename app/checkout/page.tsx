"use client";

import { useState, useEffect, ReactNode } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { z } from "zod";
import {
  MapPin,
  ChevronRight,
  Home,
  Briefcase,
  MoreHorizontal,
  Plus,
  CheckCircle,
} from "@/lib/icons";
import { useCartStore } from "@/store/cart";
import { useAuthStore } from "@/store/auth";
import { usersApi } from "@/lib/api";
import { Address } from "@/types";
import { formatFCFA } from "@/lib/utils";
import Button from "@/components/ui/Button";

const addressSchema = z.object({
  phone: z
    .string()
    .regex(/^(\+225|225)?[0-9]{10}$/, "Numéro invalide — ex: 0701234567"),
  commune: z.string().min(1, "Commune requise"),
  quartier: z.string().min(3, "Quartier/adresse requis (min. 3 caractères)"),
  instructions: z.string().optional(),
  label: z.enum(["Maison", "Bureau", "Autre"]),
});

type NewAddressForm = z.infer<typeof addressSchema>;
type FormErrors = Partial<Record<keyof NewAddressForm, string>>;

const COMMUNES = [
  "Abobo",
  "Adjamé",
  "Attécoubé",
  "Cocody",
  "Koumassi",
  "Marcory",
  "Plateau",
  "Port-Bouët",
  "Treichville",
  "Yopougon",
  "Bouaké",
  "Yamoussoukro",
  "San-Pédro",
  "Daloa",
  "Korhogo",
];

const LABEL_OPTIONS: Array<{ value: NewAddressForm["label"]; icon: ReactNode; label: string }> = [
  { value: "Maison", icon: <Home size={16} />, label: "Maison" },
  { value: "Bureau", icon: <Briefcase size={16} />, label: "Bureau" },
  { value: "Autre", icon: <MoreHorizontal size={16} />, label: "Autre" },
];

function labelIcon(label: string): ReactNode {
  return LABEL_OPTIONS.find((o) => o.value === label)?.icon ?? <MapPin size={16} />;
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

export default function CheckoutAddressPage() {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore((s) => s.subtotal());
  const shipping = useCartStore((s) => s.shipping());
  const total = useCartStore((s) => s.total());
  const discount = useCartStore((s) => s.discount);
  const itemCount = useCartStore((s) => s.itemCount());
  const token = useAuthStore((s) => s.token);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push("/connexion?redirect=/checkout");
    }
  }, [isAuthenticated, router]);

  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [addressesError, setAddressesError] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showNewForm, setShowNewForm] = useState(false);

  const [form, setForm] = useState<NewAddressForm>({
    phone: "",
    commune: "",
    quartier: "",
    instructions: "",
    label: "Maison",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isDefault, setIsDefault] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    if (!token) return;
    usersApi
      .getAddresses(token)
      .then((res) => {
        const data = (res as { data: Address[] }).data ?? [];
        setSavedAddresses(data);
        const def = data.find((a) => a.isDefault) ?? data[0];
        if (def) {
          setSelectedId(def.id);
        } else {
          setShowNewForm(true);
        }
      })
      .catch(() => {
        setAddressesError("Impossible de charger vos adresses enregistrées.");
        setShowNewForm(true);
      })
      .finally(() => setLoadingAddresses(false));
  }, [token]);

  if (!isAuthenticated()) return null;

  if (items.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <p className="font-display text-xl font-bold text-gray-800">
          Votre panier est vide
        </p>
        <p className="text-sm text-gray-500 font-sans">
          Ajoutez des articles avant de passer commande.
        </p>
        <Link href="/">
          <Button variant="primary" size="lg">
            Continuer mes achats
          </Button>
        </Link>
      </div>
    );
  }

  const setField = <K extends keyof NewAddressForm>(key: K, value: NewAddressForm[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
    if (apiError) setApiError("");
  };

  const handleContinue = async () => {
    setApiError("");

    if (!showNewForm && selectedId) {
      const addr = savedAddresses.find((a) => a.id === selectedId);
      if (!addr) return;
      sessionStorage.setItem(
        "checkout-address",
        JSON.stringify({
          addressId: addr.id,
          label: addr.label,
          commune: addr.commune,
          quartier: addr.quartier,
          phone: addr.phone,
          instructions: addr.instructions,
        })
      );
      router.push("/checkout/livraison");
      return;
    }

    const result = addressSchema.safeParse(form);
    if (!result.success) {
      const newErrors: FormErrors = {};
      result.error.errors.forEach((err) => {
        const key = err.path[0] as keyof NewAddressForm;
        newErrors[key] = err.message;
      });
      setErrors(newErrors);
      return;
    }

    if (!token) return;
    setSubmitting(true);
    try {
      const created = (await usersApi.createAddress(token, {
        ...result.data,
        city: "Abidjan",
        isDefault,
      })) as Address;
      sessionStorage.setItem(
        "checkout-address",
        JSON.stringify({
          addressId: created.id,
          label: created.label,
          commune: created.commune,
          quartier: created.quartier,
          phone: created.phone,
          instructions: created.instructions,
        })
      );
      router.push("/checkout/livraison");
    } catch {
      setApiError("Impossible d'enregistrer cette adresse. Veuillez réessayer.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <OrderStepHeader step={1} />

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Left — Adresse */}
        <div className="flex-1">
          <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-6">
              <MapPin size={20} className="text-brand-navy" />
              <h1 className="font-display text-xl font-extrabold text-gray-900">
                Adresse de livraison
              </h1>
            </div>

            {addressesError && (
              <div className="mb-4 bg-yellow-50 border border-yellow-200 rounded-lg px-3 py-2.5">
                <p className="text-xs text-yellow-700 font-sans">{addressesError}</p>
              </div>
            )}

            {loadingAddresses ? (
              <p className="text-sm text-gray-400 font-sans">Chargement de vos adresses...</p>
            ) : (
              <>
                {savedAddresses.length > 0 && !showNewForm && (
                  <div className="space-y-3 mb-6">
                    {savedAddresses.map((addr) => {
                      const isSelected = selectedId === addr.id;
                      return (
                        <button
                          key={addr.id}
                          type="button"
                          onClick={() => setSelectedId(addr.id)}
                          aria-label={`Sélectionner l'adresse ${addr.label}`}
                          className={`w-full text-left border-2 rounded-xl p-4 transition-all duration-150 ${
                            isSelected
                              ? "border-brand-navy bg-brand-navy/5"
                              : "border-gray-100 hover:border-gray-300 bg-white"
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div
                              className={`mt-0.5 flex-shrink-0 p-2 rounded-lg ${
                                isSelected ? "text-brand-navy bg-brand-navy/10" : "text-gray-400 bg-gray-100"
                              }`}
                            >
                              {labelIcon(addr.label)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <p className={`font-semibold text-sm font-sans ${isSelected ? "text-brand-navy" : "text-gray-800"}`}>
                                  {addr.label}
                                </p>
                                {addr.isDefault && (
                                  <span className="text-[10px] font-bold text-brand-cash bg-[#E8F5E9] px-2 py-0.5 rounded-full">
                                    Par défaut
                                  </span>
                                )}
                              </div>
                              <p className="text-sm text-gray-700 font-sans mt-0.5">
                                {addr.quartier}, {addr.commune}
                              </p>
                              <p className="text-xs text-gray-400 font-sans">{addr.phone}</p>
                            </div>
                            {isSelected && (
                              <CheckCircle size={18} className="text-brand-navy flex-shrink-0" />
                            )}
                          </div>
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      onClick={() => {
                        setShowNewForm(true);
                        setSelectedId(null);
                      }}
                      className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-gray-200 rounded-xl p-3 text-sm font-semibold text-gray-500 font-sans hover:border-brand-navy hover:text-brand-navy transition-colors"
                    >
                      <Plus size={16} />
                      Ajouter une nouvelle adresse
                    </button>
                  </div>
                )}

                {showNewForm && (
                  <div className="space-y-5">
                    {savedAddresses.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowNewForm(false);
                          const def = savedAddresses.find((a) => a.isDefault) ?? savedAddresses[0];
                          setSelectedId(def?.id ?? null);
                        }}
                        className="text-xs text-brand-navy font-semibold font-sans hover:underline"
                      >
                        ← Choisir une adresse enregistrée
                      </button>
                    )}

                    {/* Phone */}
                    <div className="space-y-1">
                      <label className="text-sm font-semibold text-gray-700 font-sans">
                        Numéro de téléphone <span className="text-red-500">*</span>
                      </label>
                      <div className="flex gap-2">
                        <span className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm font-sans text-gray-500 bg-gray-50 flex items-center">
                          +225
                        </span>
                        <input
                          type="tel"
                          value={form.phone}
                          onChange={(e) => setField("phone", e.target.value)}
                          placeholder="07 01 23 45 67"
                          className={`flex-1 border rounded-lg px-3 py-2.5 text-sm font-sans focus:outline-none transition-colors ${
                            errors.phone
                              ? "border-red-400 focus:border-red-500"
                              : "border-gray-200 focus:border-brand-navy"
                          }`}
                        />
                      </div>
                      {errors.phone && (
                        <p className="text-xs text-red-500 font-sans">{errors.phone}</p>
                      )}
                    </div>

                    {/* Commune */}
                    <div className="space-y-1">
                      <label className="text-sm font-semibold text-gray-700 font-sans">
                        Commune <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={form.commune}
                        onChange={(e) => setField("commune", e.target.value)}
                        className={`w-full border rounded-lg px-3 py-2.5 text-sm font-sans focus:outline-none transition-colors appearance-none bg-white ${
                          errors.commune
                            ? "border-red-400 focus:border-red-500"
                            : "border-gray-200 focus:border-brand-navy"
                        }`}
                      >
                        <option value="">Sélectionner une commune</option>
                        {COMMUNES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                      {errors.commune && (
                        <p className="text-xs text-red-500 font-sans">{errors.commune}</p>
                      )}
                    </div>

                    {/* Quartier */}
                    <div className="space-y-1">
                      <label className="text-sm font-semibold text-gray-700 font-sans">
                        Quartier / Adresse <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        value={form.quartier}
                        onChange={(e) => setField("quartier", e.target.value)}
                        placeholder="Ex: Cocody Riviera 3, Rue des Jardins"
                        rows={2}
                        className={`w-full border rounded-lg px-3 py-2.5 text-sm font-sans focus:outline-none transition-colors resize-none ${
                          errors.quartier
                            ? "border-red-400 focus:border-red-500"
                            : "border-gray-200 focus:border-brand-navy"
                        }`}
                      />
                      {errors.quartier && (
                        <p className="text-xs text-red-500 font-sans">{errors.quartier}</p>
                      )}
                    </div>

                    {/* Instructions */}
                    <div className="space-y-1">
                      <label className="text-sm font-semibold text-gray-700 font-sans">
                        Instructions de livraison{" "}
                        <span className="text-gray-400 font-normal">(optionnel)</span>
                      </label>
                      <textarea
                        value={form.instructions}
                        onChange={(e) => setField("instructions", e.target.value)}
                        placeholder="Ex: Immeuble bleu en face de la mosquée, appeler avant d'arriver"
                        rows={2}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm font-sans focus:outline-none focus:border-brand-navy transition-colors resize-none"
                      />
                    </div>

                    {/* Address label */}
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-gray-700 font-sans">
                        Type d'adresse
                      </label>
                      <div className="flex gap-2 flex-wrap">
                        {LABEL_OPTIONS.map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setField("label", opt.value)}
                            aria-label={`Sélectionner ${opt.label}`}
                            className={`flex items-center gap-1.5 px-3 py-2.5 rounded-lg border-2 text-sm font-semibold font-sans transition-colors min-h-[44px] ${
                              form.label === opt.value
                                ? "border-brand-navy text-brand-navy bg-brand-navy/5"
                                : "border-gray-200 text-gray-500 hover:border-gray-300"
                            }`}
                          >
                            {opt.icon}
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Default checkbox */}
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isDefault}
                        onChange={(e) => setIsDefault(e.target.checked)}
                        className="w-4 h-4 accent-brand-navy"
                      />
                      <span className="text-sm text-gray-600 font-sans">
                        Définir comme adresse par défaut
                      </span>
                    </label>
                  </div>
                )}

                {apiError && (
                  <p className="text-sm text-red-500 font-sans mt-4">{apiError}</p>
                )}
              </>
            )}

            <div className="mt-8 flex justify-end">
              <Button
                variant="primary"
                size="lg"
                onClick={handleContinue}
                loading={submitting}
                disabled={loadingAddresses}
                className="w-full md:w-auto min-w-40"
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
                <div key={item.product.id} className="flex justify-between items-center gap-2 text-sm font-sans">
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
                <span>Livraison</span>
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

