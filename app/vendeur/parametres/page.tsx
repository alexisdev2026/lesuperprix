"use client";

import { useState, useEffect } from "react";
import { z } from "zod";
import { Save, Store, Bell, ShieldCheck } from "@/lib/icons";
import Button from "@/components/ui/Button";
import { useAuthStore } from "@/store/auth";
import { useToastStore } from "@/lib/toast";
import { cn } from "@/lib/utils";
import { vendorsApi } from "@/lib/api";
import type { Category } from "@/types";

const shopSchema = z.object({
  shopName: z.string().min(3, "Nom requis (3 car. min)"),
  description: z.string().min(10, "Description requise (10 car. min)"),
  category: z.string().min(1, "Catégorie requise"),
  city: z.string().min(1, "Ville requise"),
  phone: z.string().min(8, "Téléphone invalide"),
  email: z.string().email("Email invalide"),
});

type ShopForm = z.infer<typeof shopSchema>;
type ShopErrors = Partial<Record<keyof ShopForm, string>>;

const CITIES = ["Abidjan", "Bouaké", "Yamoussoukro", "San-Pédro", "Daloa"];

const SECTION_CLS = "bg-white border border-gray-100 rounded-2xl shadow-sm p-5 md:p-6 space-y-5";
const INPUT_CLS = (err?: string) =>
  cn(
    "w-full border rounded-xl px-3 py-2.5 text-sm font-sans focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange transition",
    err ? "border-red-400" : "border-gray-200"
  );

export default function VendeurParametresPage() {
  const { user, token } = useAuthStore();
  const { show } = useToastStore();
  const [categories, setCategories] = useState<Category[]>([]);

  const [form, setForm] = useState<ShopForm>({
    shopName: "",
    description: "",
    category: "",
    city: "",
    phone: "",
    email: user?.email ?? "",
  });

  useEffect(() => {
    const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";
    fetch(`${API}/categories`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => { if (json) setCategories(json.data ?? json); })
      .catch(() => {});
  }, []);

  // Pré-remplissage avec les vraies infos de la boutique
  useEffect(() => {
    if (!token) return;
    vendorsApi
      .me(token)
      .then((res) => {
        const raw = res as { data?: Record<string, unknown> } & Record<string, unknown>;
        const v = (raw.data ?? raw) as Record<string, unknown>;
        const str = (...keys: string[]) => {
          for (const k of keys) if (typeof v[k] === "string") return v[k] as string;
          return "";
        };
        setForm((prev) => ({
          shopName:    str("shopName", "name") || prev.shopName,
          description: str("description", "shopDescription") || prev.description,
          category:    str("category", "mainCategory") || prev.category,
          city:        str("city") || prev.city,
          phone:       str("phone") || prev.phone,
          email:       str("email") || prev.email,
        }));
      })
      .catch(() => {});
  }, [token]);
  const [errors, setErrors] = useState<ShopErrors>({});
  const [saving, setSaving] = useState(false);

  const [notifs, setNotifs] = useState({
    newOrder: true,
    orderStatus: true,
    newReview: false,
    weeklyReport: true,
  });

  const setField = <K extends keyof ShopForm>(key: K, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleSave = async () => {
    const result = shopSchema.safeParse(form);
    if (!result.success) {
      const errs: ShopErrors = {};
      result.error.errors.forEach((e) => {
        const k = e.path[0] as keyof ShopForm;
        if (!errs[k]) errs[k] = e.message;
      });
      setErrors(errs);
      return;
    }
    if (!token) return;
    setSaving(true);
    try {
      await vendorsApi.updateMe(token, result.data);
      show("Paramètres enregistrés", "success");
    } catch (err) {
      show(err instanceof Error ? err.message : "Impossible d'enregistrer les paramètres", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-display font-extrabold text-gray-900">Paramètres</h1>
        <p className="text-sm text-gray-500 font-sans mt-1">
          Gérez les informations de votre boutique et vos préférences.
        </p>
      </div>

      {/* Infos boutique */}
      <section className={SECTION_CLS}>
        <div className="flex items-center gap-2 pb-1 border-b border-gray-100">
          <Store size={18} className="text-brand-orange" />
          <h2 className="font-display font-bold text-gray-900">Informations boutique</h2>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Nom de la boutique <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.shopName}
              onChange={(e) => setField("shopName", e.target.value)}
              className={INPUT_CLS(errors.shopName)}
            />
            {errors.shopName && <p className="text-xs text-red-500 mt-1">{errors.shopName}</p>}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setField("description", e.target.value)}
              className={cn(INPUT_CLS(errors.description), "resize-none")}
            />
            {errors.description && (
              <p className="text-xs text-red-500 mt-1">{errors.description}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Catégorie principale
              </label>
              <select
                value={form.category}
                onChange={(e) => setField("category", e.target.value)}
                className={cn(INPUT_CLS(errors.category), "bg-white")}
              >
                <option value="">Choisir...</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.icon} {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Ville</label>
              <select
                value={form.city}
                onChange={(e) => setField("city", e.target.value)}
                className={cn(INPUT_CLS(errors.city), "bg-white")}
              >
                {CITIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className={SECTION_CLS}>
        <div className="flex items-center gap-2 pb-1 border-b border-gray-100">
          <ShieldCheck size={18} className="text-brand-orange" />
          <h2 className="font-display font-bold text-gray-900">Coordonnées de contact</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Téléphone <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setField("phone", e.target.value)}
              className={INPUT_CLS(errors.phone)}
            />
            {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Email professionnel <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setField("email", e.target.value)}
              className={INPUT_CLS(errors.email)}
            />
            {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
          </div>
        </div>

        {/* Commission (lecture seule) */}
        <div className="bg-gray-50 rounded-xl px-4 py-3 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-gray-700">Taux de commission Le Super Prix</p>
            <p className="text-xs text-gray-400 font-sans">Défini par Le Super Prix — non modifiable</p>
          </div>
          <span className="font-display font-bold text-brand-orange text-xl">8%</span>
        </div>
      </section>

      {/* Notifications */}
      <section className={SECTION_CLS}>
        <div className="flex items-center gap-2 pb-1 border-b border-gray-100">
          <Bell size={18} className="text-brand-orange" />
          <h2 className="font-display font-bold text-gray-900">Notifications</h2>
        </div>

        <div className="space-y-4">
          {(
            [
              { key: "newOrder", label: "Nouvelle commande reçue", desc: "SMS + email dès qu'une commande est passée" },
              { key: "orderStatus", label: "Changement de statut de commande", desc: "Alertes pour confirmée, expédiée, livrée" },
              { key: "newReview", label: "Nouvel avis client", desc: "Notification lors d'un nouvel avis sur vos produits" },
              { key: "weeklyReport", label: "Rapport hebdomadaire", desc: "Récapitulatif des ventes chaque lundi matin" },
            ] as { key: keyof typeof notifs; label: string; desc: string }[]
          ).map(({ key, label, desc }) => (
            <label key={key} className="flex items-start justify-between gap-4 cursor-pointer group">
              <div>
                <p className="text-sm font-semibold text-gray-800 group-hover:text-gray-900">{label}</p>
                <p className="text-xs text-gray-400 font-sans mt-0.5">{desc}</p>
              </div>
              <div className="relative flex-shrink-0 mt-0.5">
                <input
                  type="checkbox"
                  checked={notifs[key]}
                  onChange={(e) => setNotifs((prev) => ({ ...prev, [key]: e.target.checked }))}
                  className="sr-only"
                />
                <div
                  className={cn(
                    "w-10 h-6 rounded-full transition-colors",
                    notifs[key] ? "bg-brand-orange" : "bg-gray-200"
                  )}
                >
                  <div
                    className={cn(
                      "absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform",
                      notifs[key] ? "translate-x-5" : "translate-x-1"
                    )}
                  />
                </div>
              </div>
            </label>
          ))}
        </div>
      </section>

      {/* Enregistrer */}
      <div className="flex flex-col sm:flex-row sm:justify-end">
        <Button variant="primary" size="lg" loading={saving} onClick={handleSave} className="w-full sm:w-auto">
          <Save size={16} />
          Enregistrer les modifications
        </Button>
      </div>
    </div>
  );
}
