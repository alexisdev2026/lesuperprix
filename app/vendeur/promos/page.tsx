"use client";

import { useState } from "react";
import { Plus, Tag, ToggleLeft, ToggleRight, Copy } from "@/lib/icons";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { useToastStore } from "@/lib/toast";
import { formatFCFA } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { z } from "zod";

type CouponType = "percent" | "fixed";

interface Coupon {
  id: string;
  code: string;
  type: CouponType;
  value: number;
  minOrder: number;
  usedCount: number;
  maxUses: number;
  active: boolean;
  expiresAt: string;
}

const MOCK_COUPONS: Coupon[] = [
  {
    id: "1",
    code: "BIENVENUE10",
    type: "percent",
    value: 10,
    minOrder: 5000,
    usedCount: 23,
    maxUses: 100,
    active: true,
    expiresAt: "2026-12-31",
  },
  {
    id: "2",
    code: "FLASH500",
    type: "fixed",
    value: 500,
    minOrder: 2000,
    usedCount: 45,
    maxUses: 50,
    active: true,
    expiresAt: "2026-06-30",
  },
];

const couponSchema = z.object({
  code: z
    .string()
    .min(3, "Le code doit faire au moins 3 caracteres")
    .max(20, "Le code ne peut pas depasser 20 caracteres")
    .regex(/^[A-Z0-9]+$/, "Le code doit etre en majuscules (lettres et chiffres)"),
  type: z.enum(["percent", "fixed"]),
  value: z
    .number({ invalid_type_error: "Entrez une valeur numerique" })
    .positive("La valeur doit etre positive"),
  minOrder: z
    .number({ invalid_type_error: "Entrez un montant numerique" })
    .min(0, "Le montant minimum ne peut pas etre negatif"),
  maxUses: z
    .number({ invalid_type_error: "Entrez un nombre" })
    .int()
    .positive("Le nombre d'utilisations doit etre positif"),
  expiresAt: z.string().min(1, "Selectionnez une date d'expiration"),
});

type CouponForm = z.infer<typeof couponSchema>;

function generateCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  return Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

export default function PromoPage() {
  const { show } = useToastStore();
  const [coupons, setCoupons] = useState<Coupon[]>(MOCK_COUPONS);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState<CouponForm>({
    code: "",
    type: "percent",
    value: 0,
    minOrder: 0,
    maxUses: 100,
    expiresAt: "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof CouponForm, string>>>({});

  const updateField = <K extends keyof CouponForm>(key: K, val: CouponForm[K]) => {
    setForm((prev) => ({ ...prev, [key]: val }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const openModal = () => {
    setForm({
      code: "",
      type: "percent",
      value: 0,
      minOrder: 0,
      maxUses: 100,
      expiresAt: "",
    });
    setErrors({});
    setModalOpen(true);
  };

  const toggleActive = (coupon: Coupon) => {
    setCoupons((prev) =>
      prev.map((c) => (c.id === coupon.id ? { ...c, active: !c.active } : c))
    );
    show(
      coupon.active ? `${coupon.code} desactive` : `${coupon.code} active`,
      coupon.active ? "info" : "success"
    );
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code).then(() => {
      show(`Code ${code} copie`, "success");
    });
  };

  const handleSubmit = async () => {
    const result = couponSchema.safeParse(form);
    if (!result.success) {
      const fieldErrors: Partial<Record<keyof CouponForm, string>> = {};
      result.error.issues.forEach((issue) => {
        const key = issue.path[0] as keyof CouponForm;
        fieldErrors[key] = issue.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 500));

    const newCoupon: Coupon = {
      id: Date.now().toString(),
      ...result.data,
      usedCount: 0,
      active: true,
    };
    setCoupons((prev) => [newCoupon, ...prev]);
    show(`Coupon ${newCoupon.code} cree`, "success");
    setSubmitting(false);
    setModalOpen(false);
  };

  const formatValue = (coupon: Coupon) =>
    coupon.type === "percent"
      ? `-${coupon.value}%`
      : `-${formatFCFA(coupon.value)}`;

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div>
          <h1 className="text-2xl font-display font-extrabold text-gray-900">
            Promotions & Coupons
          </h1>
          <p className="text-sm text-gray-500 font-sans mt-1">
            Gerez vos codes de reduction et offres speciales.
          </p>
        </div>
        <Button variant="primary" size="md" onClick={openModal} className="flex-shrink-0 self-start">
          <Plus size={16} />
          Nouveau coupon
        </Button>
      </div>

      {/* Liste des coupons */}
      {coupons.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center">
          <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
            <Tag size={32} className="text-gray-400" />
          </div>
          <h2 className="font-display font-bold text-gray-900 text-lg mb-1">
            Aucun coupon
          </h2>
          <p className="text-gray-400 text-sm font-sans mb-4">
            Creez votre premier code de reduction pour attirer plus de clients.
          </p>
          <Button variant="primary" size="md" onClick={openModal}>
            <Plus size={16} />
            Creer un coupon
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {coupons.map((coupon) => {
            const usagePercent = Math.round((coupon.usedCount / coupon.maxUses) * 100);
            const isExpired = coupon.expiresAt < today;

            return (
              <div
                key={coupon.id}
                className={cn(
                  "bg-white rounded-2xl border shadow-sm p-4 md:p-5 transition-opacity",
                  !coupon.active || isExpired
                    ? "border-gray-100 opacity-60"
                    : "border-gray-100"
                )}
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  {/* Code + valeur */}
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-12 h-12 rounded-xl bg-brand-orange/10 flex items-center justify-center flex-shrink-0">
                      <Tag size={20} className="text-brand-orange" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-display font-bold text-gray-900 text-lg tracking-wider">
                          {coupon.code}
                        </p>
                        <button
                          onClick={() => copyCode(coupon.code)}
                          aria-label={`Copier le code ${coupon.code}`}
                          className="text-gray-400 hover:text-brand-orange transition-colors"
                        >
                          <Copy size={14} />
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2 mt-1">
                        <span className="bg-brand-orange/10 text-brand-orange text-xs font-bold px-2 py-0.5 rounded-full">
                          {formatValue(coupon)}
                        </span>
                        <span className="bg-gray-100 text-gray-600 text-xs font-medium px-2 py-0.5 rounded-full">
                          Min. {formatFCFA(coupon.minOrder)}
                        </span>
                        {isExpired && (
                          <span className="bg-red-50 text-red-600 text-xs font-medium px-2 py-0.5 rounded-full">
                            Expire
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Stats + actions */}
                  <div className="flex items-center gap-4 flex-shrink-0">
                    {/* Utilisation */}
                    <div className="text-right min-w-[90px]">
                      <p className="text-xs text-gray-400 font-sans">Utilisations</p>
                      <p className="text-sm font-bold text-gray-800 font-sans">
                        {coupon.usedCount}/{coupon.maxUses}
                      </p>
                      <div className="h-1.5 bg-gray-100 rounded-full mt-1 w-20">
                        <div
                          className={cn(
                            "h-full rounded-full",
                            usagePercent >= 80 ? "bg-red-400" : "bg-brand-orange"
                          )}
                          style={{ width: `${Math.min(usagePercent, 100)}%` }}
                        />
                      </div>
                    </div>

                    {/* Expire */}
                    <div className="text-right min-w-[80px]">
                      <p className="text-xs text-gray-400 font-sans">Expire le</p>
                      <p className="text-sm font-medium text-gray-700 font-sans">
                        {new Date(coupon.expiresAt).toLocaleDateString("fr-CI", {
                          day: "2-digit",
                          month: "short",
                        })}
                      </p>
                    </div>

                    {/* Toggle */}
                    <button
                      onClick={() => toggleActive(coupon)}
                      aria-label={coupon.active ? "Desactiver le coupon" : "Activer le coupon"}
                      aria-pressed={coupon.active}
                      className="transition-colors"
                    >
                      {coupon.active ? (
                        <ToggleRight size={32} className="text-brand-orange" />
                      ) : (
                        <ToggleLeft size={32} className="text-gray-300" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal creation coupon */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Creer un coupon"
        size="md"
      >
        <div className="space-y-4">
          {/* Code */}
          <div>
            <label
              htmlFor="coupon-code"
              className="block text-sm font-semibold text-gray-700 font-sans mb-1.5"
            >
              Code <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-2">
              <input
                id="coupon-code"
                type="text"
                value={form.code}
                onChange={(e) => updateField("code", e.target.value.toUpperCase())}
                placeholder="ex: PROMO2026"
                maxLength={20}
                className={cn(
                  "flex-1 border rounded-xl px-3 py-2.5 text-sm font-display font-bold tracking-wider text-gray-900 placeholder:text-gray-400 placeholder:font-sans placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange",
                  errors.code ? "border-red-400" : "border-gray-200"
                )}
              />
              <Button
                variant="ghost"
                size="md"
                type="button"
                onClick={() => updateField("code", generateCode())}
                className="border border-gray-200 text-gray-500"
              >
                Generer
              </Button>
            </div>
            {errors.code && (
              <p className="text-xs text-red-500 font-sans mt-1">{errors.code}</p>
            )}
          </div>

          {/* Type + Valeur */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="coupon-type"
                className="block text-sm font-semibold text-gray-700 font-sans mb-1.5"
              >
                Type
              </label>
              <select
                id="coupon-type"
                value={form.type}
                onChange={(e) => updateField("type", e.target.value as CouponType)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm font-sans text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange"
              >
                <option value="percent">% de reduction</option>
                <option value="fixed">Montant fixe (FCFA)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="coupon-value"
                className="block text-sm font-semibold text-gray-700 font-sans mb-1.5"
              >
                Valeur <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="coupon-value"
                  type="number"
                  min={1}
                  max={form.type === "percent" ? 100 : undefined}
                  value={form.value || ""}
                  onChange={(e) => updateField("value", Number(e.target.value))}
                  className={cn(
                    "w-full border rounded-xl px-3 py-2.5 pr-10 text-sm font-sans text-gray-800 focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange",
                    errors.value ? "border-red-400" : "border-gray-200"
                  )}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 font-sans">
                  {form.type === "percent" ? "%" : "F"}
                </span>
              </div>
              {errors.value && (
                <p className="text-xs text-red-500 font-sans mt-1">{errors.value}</p>
              )}
            </div>
          </div>

          {/* Commande min + Max utilisations */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="coupon-min"
                className="block text-sm font-semibold text-gray-700 font-sans mb-1.5"
              >
                Commande minimum
              </label>
              <input
                id="coupon-min"
                type="number"
                min={0}
                value={form.minOrder || ""}
                onChange={(e) => updateField("minOrder", Number(e.target.value))}
                placeholder="0"
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm font-sans text-gray-800 focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange"
              />
              <p className="text-xs text-gray-400 font-sans mt-0.5">en FCFA</p>
            </div>

            <div>
              <label
                htmlFor="coupon-maxuses"
                className="block text-sm font-semibold text-gray-700 font-sans mb-1.5"
              >
                Max utilisations <span className="text-red-500">*</span>
              </label>
              <input
                id="coupon-maxuses"
                type="number"
                min={1}
                value={form.maxUses || ""}
                onChange={(e) => updateField("maxUses", Number(e.target.value))}
                className={cn(
                  "w-full border rounded-xl px-3 py-2.5 text-sm font-sans text-gray-800 focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange",
                  errors.maxUses ? "border-red-400" : "border-gray-200"
                )}
              />
              {errors.maxUses && (
                <p className="text-xs text-red-500 font-sans mt-1">{errors.maxUses}</p>
              )}
            </div>
          </div>

          {/* Date expiration */}
          <div>
            <label
              htmlFor="coupon-expires"
              className="block text-sm font-semibold text-gray-700 font-sans mb-1.5"
            >
              Date d'expiration <span className="text-red-500">*</span>
            </label>
            <input
              id="coupon-expires"
              type="date"
              min={today}
              value={form.expiresAt}
              onChange={(e) => updateField("expiresAt", e.target.value)}
              className={cn(
                "w-full border rounded-xl px-3 py-2.5 text-sm font-sans text-gray-800 focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange",
                errors.expiresAt ? "border-red-400" : "border-gray-200"
              )}
            />
            {errors.expiresAt && (
              <p className="text-xs text-red-500 font-sans mt-1">{errors.expiresAt}</p>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3 justify-end pt-2">
            <Button
              variant="ghost"
              size="md"
              onClick={() => setModalOpen(false)}
              disabled={submitting}
            >
              Annuler
            </Button>
            <Button
              variant="primary"
              size="md"
              loading={submitting}
              onClick={handleSubmit}
            >
              <Tag size={16} />
              Creer le coupon
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
