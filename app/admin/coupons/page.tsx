"use client";

import { useState } from "react";
import {
  Plus, Tag, ToggleLeft, ToggleRight, Copy, Trash2,
} from "@/lib/icons";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { useToastStore } from "@/lib/toast";
import { formatFCFA } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { z } from "zod";

type CouponScope = "PLATFORM" | "VENDOR";
type CouponType = "percent" | "fixed";

interface AdminCoupon {
  id: string;
  code: string;
  type: CouponType;
  value: number;
  minOrder: number;
  usedCount: number;
  maxUses: number;
  active: boolean;
  expiresAt: string;
  scope: CouponScope;
  vendor?: string;
}

const MOCK_COUPONS: AdminCoupon[] = [
  {
    id: "1",
    code: "BIENVENUE10",
    type: "percent",
    value: 10,
    minOrder: 5000,
    usedCount: 234,
    maxUses: 500,
    active: true,
    expiresAt: "2026-12-31",
    scope: "PLATFORM",
  },
  {
    id: "2",
    code: "FLASH500",
    type: "fixed",
    value: 500,
    minOrder: 2000,
    usedCount: 48,
    maxUses: 50,
    active: true,
    expiresAt: "2026-06-30",
    scope: "PLATFORM",
  },
  {
    id: "3",
    code: "TECH15",
    type: "percent",
    value: 15,
    minOrder: 10000,
    usedCount: 12,
    maxUses: 100,
    active: true,
    expiresAt: "2026-07-31",
    scope: "VENDOR",
    vendor: "TechAbidjanPro",
  },
  {
    id: "4",
    code: "NOEL2025",
    type: "fixed",
    value: 1000,
    minOrder: 15000,
    usedCount: 50,
    maxUses: 50,
    active: false,
    expiresAt: "2025-12-31",
    scope: "PLATFORM",
  },
];

const couponSchema = z.object({
  code: z
    .string()
    .min(3, "Code trop court (3 car. min)")
    .max(20)
    .regex(/^[A-Z0-9]+$/, "Majuscules et chiffres uniquement"),
  type: z.enum(["percent", "fixed"]),
  value: z.number({ invalid_type_error: "Valeur requise" }).positive("Valeur positive requise"),
  minOrder: z.number({ invalid_type_error: "Montant requis" }).min(0),
  maxUses: z.number({ invalid_type_error: "Nombre requis" }).int().positive(),
  expiresAt: z.string().min(1, "Date d'expiration requise"),
  scope: z.enum(["PLATFORM", "VENDOR"]),
  vendor: z.string().optional(),
});

type CouponForm = z.infer<typeof couponSchema>;

function generateCode() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  return Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

const today = new Date().toISOString().slice(0, 10);

export default function AdminCouponsPage() {
  const { show } = useToastStore();
  const [coupons, setCoupons] = useState<AdminCoupon[]>(MOCK_COUPONS);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [filterScope, setFilterScope] = useState<"ALL" | CouponScope>("ALL");
  const [form, setForm] = useState<CouponForm>({
    code: "",
    type: "percent",
    value: 0,
    minOrder: 0,
    maxUses: 100,
    expiresAt: "",
    scope: "PLATFORM",
    vendor: "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof CouponForm, string>>>({});

  const filtered =
    filterScope === "ALL" ? coupons : coupons.filter((c) => c.scope === filterScope);

  const updateField = <K extends keyof CouponForm>(key: K, val: CouponForm[K]) => {
    setForm((prev) => ({ ...prev, [key]: val }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const openModal = () => {
    setForm({ code: "", type: "percent", value: 0, minOrder: 0, maxUses: 100, expiresAt: "", scope: "PLATFORM", vendor: "" });
    setErrors({});
    setModalOpen(true);
  };

  const toggleActive = (coupon: AdminCoupon) => {
    setCoupons((prev) => prev.map((c) => (c.id === coupon.id ? { ...c, active: !c.active } : c)));
    show(coupon.active ? `${coupon.code} désactivé` : `${coupon.code} activé`, coupon.active ? "info" : "success");
  };

  const deleteCoupon = (coupon: AdminCoupon) => {
    setCoupons((prev) => prev.filter((c) => c.id !== coupon.id));
    show(`Coupon ${coupon.code} supprimé`, "error");
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code).then(() => show(`Code ${code} copié`, "success"));
  };

  const handleSubmit = async () => {
    const result = couponSchema.safeParse(form);
    if (!result.success) {
      const errs: Partial<Record<keyof CouponForm, string>> = {};
      result.error.issues.forEach((i) => {
        const k = i.path[0] as keyof CouponForm;
        errs[k] = i.message;
      });
      setErrors(errs);
      return;
    }
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 500));
    const newCoupon: AdminCoupon = { id: Date.now().toString(), ...result.data, usedCount: 0, active: true };
    setCoupons((prev) => [newCoupon, ...prev]);
    show(`Coupon ${newCoupon.code} créé`, "success");
    setSubmitting(false);
    setModalOpen(false);
  };

  const FIELD = (err?: string) =>
    cn(
      "w-full border rounded-xl px-3 py-2.5 text-sm font-sans text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange",
      err ? "border-red-400" : "border-gray-200"
    );

  return (
    <div className="p-4 md:p-8 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-extrabold text-gray-900">Coupons & Promotions</h1>
          <p className="text-sm text-gray-500 font-sans mt-1">
            {coupons.filter((c) => c.active).length} coupon(s) actif(s) sur la plateforme
          </p>
        </div>
        <Button variant="primary" size="md" onClick={openModal} className="flex-shrink-0">
          <Plus size={16} />
          Créer un coupon
        </Button>
      </div>

      {/* Filtres */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit">
        {(["ALL", "PLATFORM", "VENDOR"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilterScope(s)}
            className={cn(
              "px-4 py-1.5 rounded-lg text-sm font-medium font-sans whitespace-nowrap transition-colors",
              filterScope === s ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
            )}
          >
            {s === "ALL" ? "Tous" : s === "PLATFORM" ? "Plateforme" : "Vendeurs"}
          </button>
        ))}
      </div>

      {/* Liste */}
      <div className="space-y-3">
        {filtered.map((coupon) => {
          const pct = Math.round((coupon.usedCount / coupon.maxUses) * 100);
          const expired = coupon.expiresAt < today;
          return (
            <div
              key={coupon.id}
              className={cn(
                "bg-white rounded-2xl border shadow-sm p-4 md:p-5",
                !coupon.active || expired ? "border-gray-100 opacity-60" : "border-gray-100"
              )}
            >
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                {/* Code */}
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-brand-orange/10 flex items-center justify-center flex-shrink-0">
                    <Tag size={20} className="text-brand-orange" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-display font-bold text-gray-900 text-lg tracking-wider">
                        {coupon.code}
                      </p>
                      <button
                        onClick={() => copyCode(coupon.code)}
                        aria-label={`Copier ${coupon.code}`}
                        className="text-gray-400 hover:text-brand-orange transition-colors"
                      >
                        <Copy size={13} />
                      </button>
                      <span
                        className={cn(
                          "text-xs font-semibold px-2 py-0.5 rounded-full",
                          coupon.scope === "PLATFORM"
                            ? "bg-blue-50 text-blue-600"
                            : "bg-purple-50 text-purple-600"
                        )}
                      >
                        {coupon.scope === "PLATFORM" ? "Plateforme" : coupon.vendor}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-1">
                      <span className="bg-brand-orange/10 text-brand-orange text-xs font-bold px-2 py-0.5 rounded-full">
                        {coupon.type === "percent" ? `-${coupon.value}%` : `-${formatFCFA(coupon.value)}`}
                      </span>
                      <span className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full">
                        Min. {formatFCFA(coupon.minOrder)}
                      </span>
                      {expired && (
                        <span className="bg-red-50 text-red-600 text-xs px-2 py-0.5 rounded-full">
                          Expiré
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Stats + actions */}
                <div className="flex items-center gap-4 flex-shrink-0">
                  <div className="text-right min-w-[90px]">
                    <p className="text-xs text-gray-400">Utilisations</p>
                    <p className="text-sm font-bold text-gray-800">
                      {coupon.usedCount}/{coupon.maxUses}
                    </p>
                    <div className="h-1.5 bg-gray-100 rounded-full mt-1 w-20">
                      <div
                        className={cn(
                          "h-full rounded-full",
                          pct >= 80 ? "bg-red-400" : "bg-brand-orange"
                        )}
                        style={{ width: `${Math.min(pct, 100)}%` }}
                      />
                    </div>
                  </div>

                  <div className="text-right min-w-[70px] hidden sm:block">
                    <p className="text-xs text-gray-400">Expire</p>
                    <p className="text-sm font-medium text-gray-700">
                      {new Date(coupon.expiresAt).toLocaleDateString("fr-CI", { day: "2-digit", month: "short" })}
                    </p>
                  </div>

                  <button
                    onClick={() => toggleActive(coupon)}
                    aria-label={coupon.active ? "Désactiver" : "Activer"}
                    aria-pressed={coupon.active}
                  >
                    {coupon.active
                      ? <ToggleRight size={32} className="text-brand-orange" />
                      : <ToggleLeft size={32} className="text-gray-300" />}
                  </button>

                  <button
                    onClick={() => deleteCoupon(coupon)}
                    aria-label={`Supprimer ${coupon.code}`}
                    className="text-gray-300 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center">
            <Tag size={40} className="text-gray-200 mx-auto mb-3" />
            <p className="text-gray-500">Aucun coupon dans cette catégorie.</p>
          </div>
        )}
      </div>

      {/* Modal création */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Créer un coupon" size="md">
        <div className="space-y-4">
          {/* Code */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Code <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={form.code}
                onChange={(e) => updateField("code", e.target.value.toUpperCase())}
                maxLength={20}
                placeholder="ex: PROMO2026"
                className={cn(FIELD(errors.code), "flex-1 font-display font-bold tracking-wider")}
              />
              <Button variant="ghost" size="md" type="button" onClick={() => updateField("code", generateCode())} className="border border-gray-200">
                Générer
              </Button>
            </div>
            {errors.code && <p className="text-xs text-red-500 mt-1">{errors.code}</p>}
          </div>

          {/* Scope */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Portée</label>
            <select
              value={form.scope}
              onChange={(e) => updateField("scope", e.target.value as CouponScope)}
              className={FIELD()}
            >
              <option value="PLATFORM">Plateforme (tous les clients)</option>
              <option value="VENDOR">Vendeur spécifique</option>
            </select>
          </div>

          {form.scope === "VENDOR" && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Vendeur</label>
              <input
                type="text"
                value={form.vendor ?? ""}
                onChange={(e) => updateField("vendor", e.target.value)}
                placeholder="Nom de la boutique"
                className={FIELD()}
              />
            </div>
          )}

          {/* Type + Valeur */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Type</label>
              <select
                value={form.type}
                onChange={(e) => updateField("type", e.target.value as CouponType)}
                className={FIELD()}
              >
                <option value="percent">% de réduction</option>
                <option value="fixed">Montant fixe (FCFA)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Valeur <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  min={1}
                  value={form.value || ""}
                  onChange={(e) => updateField("value", Number(e.target.value))}
                  className={cn(FIELD(errors.value), "pr-8")}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">
                  {form.type === "percent" ? "%" : "F"}
                </span>
              </div>
              {errors.value && <p className="text-xs text-red-500 mt-1">{errors.value}</p>}
            </div>
          </div>

          {/* Min + MaxUses */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Commande min (FCFA)</label>
              <input
                type="number"
                min={0}
                value={form.minOrder || ""}
                onChange={(e) => updateField("minOrder", Number(e.target.value))}
                className={FIELD()}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Max utilisations <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min={1}
                value={form.maxUses || ""}
                onChange={(e) => updateField("maxUses", Number(e.target.value))}
                className={FIELD(errors.maxUses)}
              />
              {errors.maxUses && <p className="text-xs text-red-500 mt-1">{errors.maxUses}</p>}
            </div>
          </div>

          {/* Date expiration */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Date d&apos;expiration <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              min={today}
              value={form.expiresAt}
              onChange={(e) => updateField("expiresAt", e.target.value)}
              className={FIELD(errors.expiresAt)}
            />
            {errors.expiresAt && <p className="text-xs text-red-500 mt-1">{errors.expiresAt}</p>}
          </div>

          <div className="flex gap-3 justify-end pt-2">
            <Button variant="ghost" size="md" onClick={() => setModalOpen(false)} disabled={submitting}>
              Annuler
            </Button>
            <Button variant="primary" size="md" loading={submitting} onClick={handleSubmit}>
              <Tag size={16} />
              Créer le coupon
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
