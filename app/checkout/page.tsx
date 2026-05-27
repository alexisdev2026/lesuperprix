"use client";

import { useState, ReactNode } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { z } from "zod";
import { MapPin, ChevronRight, Home, Briefcase, MoreHorizontal } from "lucide-react";
import { useCartStore } from "@/store/cart";
import { formatFCFA } from "@/lib/utils";
import Button from "@/components/ui/Button";

const addressSchema = z.object({
  firstName: z.string().min(2, "Prénom requis (min. 2 caractères)"),
  lastName: z.string().min(2, "Nom requis (min. 2 caractères)"),
  phone: z
    .string()
    .regex(/^(\+225|225)?[0-9]{10}$/, "Numéro invalide — ex: 0701234567"),
  commune: z.string().min(1, "Commune requise"),
  quartier: z.string().min(3, "Quartier/adresse requis (min. 3 caractères)"),
  instructions: z.string().optional(),
  label: z.enum(["Maison", "Bureau", "Autre"]),
});

type AddressForm = z.infer<typeof addressSchema>;
type FormErrors = Partial<Record<keyof AddressForm, string>>;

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

const LABEL_OPTIONS: Array<{ value: AddressForm["label"]; icon: ReactNode; label: string }> = [
  { value: "Maison", icon: <Home size={16} />, label: "Maison" },
  { value: "Bureau", icon: <Briefcase size={16} />, label: "Bureau" },
  { value: "Autre", icon: <MoreHorizontal size={16} />, label: "Autre" },
];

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

export default function CheckoutAddressPage() {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore((s) => s.subtotal());
  const shipping = useCartStore((s) => s.shipping());
  const total = useCartStore((s) => s.total());
  const discount = useCartStore((s) => s.discount);
  const itemCount = useCartStore((s) => s.itemCount());

  const [form, setForm] = useState<AddressForm>({
    firstName: "",
    lastName: "",
    phone: "",
    commune: "",
    quartier: "",
    instructions: "",
    label: "Maison",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [saveDefault, setSaveDefault] = useState(false);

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

  const setField = <K extends keyof AddressForm>(key: K, value: AddressForm[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const handleContinue = () => {
    const result = addressSchema.safeParse(form);
    if (!result.success) {
      const newErrors: FormErrors = {};
      result.error.errors.forEach((err) => {
        const key = err.path[0] as keyof AddressForm;
        newErrors[key] = err.message;
      });
      setErrors(newErrors);
      return;
    }
    sessionStorage.setItem(
      "checkout-address",
      JSON.stringify({ ...result.data, saveDefault })
    );
    router.push("/checkout/livraison");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <OrderStepHeader step={1} />

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Left — Form */}
        <div className="flex-1">
          <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-6">
              <MapPin size={20} className="text-brand-orange" />
              <h1 className="font-display text-xl font-extrabold text-gray-900">
                Adresse de livraison
              </h1>
            </div>

            <div className="space-y-5">
              {/* First name + Last name */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-gray-700 font-sans">
                    Prénom <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.firstName}
                    onChange={(e) => setField("firstName", e.target.value)}
                    placeholder="Kouamé"
                    className={`w-full border rounded-lg px-3 py-2.5 text-sm font-sans focus:outline-none transition-colors ${
                      errors.firstName
                        ? "border-red-400 focus:border-red-500"
                        : "border-gray-200 focus:border-brand-orange"
                    }`}
                  />
                  {errors.firstName && (
                    <p className="text-xs text-red-500 font-sans">{errors.firstName}</p>
                  )}
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-gray-700 font-sans">
                    Nom <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.lastName}
                    onChange={(e) => setField("lastName", e.target.value)}
                    placeholder="Brou"
                    className={`w-full border rounded-lg px-3 py-2.5 text-sm font-sans focus:outline-none transition-colors ${
                      errors.lastName
                        ? "border-red-400 focus:border-red-500"
                        : "border-gray-200 focus:border-brand-orange"
                    }`}
                  />
                  {errors.lastName && (
                    <p className="text-xs text-red-500 font-sans">{errors.lastName}</p>
                  )}
                </div>
              </div>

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
                        : "border-gray-200 focus:border-brand-orange"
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
                      : "border-gray-200 focus:border-brand-orange"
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
                      : "border-gray-200 focus:border-brand-orange"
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
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm font-sans focus:outline-none focus:border-brand-orange transition-colors resize-none"
                />
              </div>

              {/* Address label */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700 font-sans">
                  Type d'adresse
                </label>
                <div className="flex gap-3">
                  {LABEL_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setField("label", opt.value)}
                      aria-label={`Sélectionner ${opt.label}`}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border-2 text-sm font-semibold font-sans transition-colors ${
                        form.label === opt.value
                          ? "border-brand-orange text-brand-orange bg-orange-50"
                          : "border-gray-200 text-gray-500 hover:border-gray-300"
                      }`}
                    >
                      {opt.icon}
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Save default checkbox */}
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={saveDefault}
                  onChange={(e) => setSaveDefault(e.target.checked)}
                  className="w-4 h-4 accent-brand-orange"
                />
                <span className="text-sm text-gray-600 font-sans">
                  Sauvegarder comme adresse par défaut
                </span>
              </label>
            </div>

            <div className="mt-8 flex justify-end">
              <Button
                variant="primary"
                size="lg"
                onClick={handleContinue}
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
