"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { z } from "zod";
import { CheckCircle2, ChevronRight, ChevronLeft, Store } from "@/lib/icons";
import { cn } from "@/lib/utils";
import Button from "@/components/ui/Button";
import type { Category } from "@/types";

// ─── Schémas Zod ──────────────────────────────────────────────

const step1Schema = z.object({
  shopName: z.string().min(3, "Nom de boutique requis (3 car. min)"),
  shopDescription: z.string().min(10, "Description requise (10 car. min)"),
  mainCategory: z.string().min(1, "Categorie principale requise"),
  city: z.string().min(1, "Ville requise"),
});

const step2Schema = z.object({
  fullName: z.string().min(2, "Nom complet requis"),
  email: z.string().email("Email invalide"),
  phone: z.string().min(8, "Telephone invalide"),
  idType: z.string().min(1, "Type de piece d'identite requis"),
});

const step3Schema = z.object({
  acceptCgu: z.literal(true, { errorMap: () => ({ message: "Vous devez accepter les CGV" }) }),
  acceptCash: z.literal(true, { errorMap: () => ({ message: "Vous devez confirmer le mode de paiement" }) }),
});

type Step1Data = z.infer<typeof step1Schema>;
type Step2Data = z.infer<typeof step2Schema>;
type Step3Data = z.infer<typeof step3Schema>;

type FieldErrors<T> = Partial<Record<keyof T, string>>;

const CITIES = ["Abidjan", "Bouake", "Yamoussoukro", "San-Pedro", "Daloa"];
const ID_TYPES = ["CNI", "Passeport", "Permis de conduire"];
const STEP_LABELS = ["Boutique", "Identite", "Validation"];

// ─── Composant ──────────────────────────────────────────────────

export default function VendeurInscriptionPage() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";
    fetch(`${API}/categories`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => { if (json) setCategories(json.data ?? json); })
      .catch(() => {});
  }, []);

  const [step1, setStep1] = useState<Step1Data>({
    shopName: "",
    shopDescription: "",
    mainCategory: "",
    city: "",
  });
  const [step2, setStep2] = useState<Step2Data>({
    fullName: "",
    email: "",
    phone: "+225 ",
    idType: "",
  });
  const [step3, setStep3] = useState({ acceptCgu: false, acceptCash: false });

  const [errors1, setErrors1] = useState<FieldErrors<Step1Data>>({});
  const [errors2, setErrors2] = useState<FieldErrors<Step2Data>>({});
  const [errors3, setErrors3] = useState<FieldErrors<Step3Data>>({});

  // ── Step 1 ──
  const handleStep1Change = <K extends keyof Step1Data>(key: K, value: string) => {
    setStep1((prev) => ({ ...prev, [key]: value }));
    setErrors1((prev) => ({ ...prev, [key]: undefined }));
  };

  const submitStep1 = () => {
    const parsed = step1Schema.safeParse(step1);
    if (!parsed.success) {
      const errs: FieldErrors<Step1Data> = {};
      parsed.error.errors.forEach((e) => {
        const k = e.path[0] as keyof Step1Data;
        if (!errs[k]) errs[k] = e.message;
      });
      setErrors1(errs);
      return;
    }
    setStep(2);
  };

  // ── Step 2 ──
  const handleStep2Change = <K extends keyof Step2Data>(key: K, value: string) => {
    setStep2((prev) => ({ ...prev, [key]: value }));
    setErrors2((prev) => ({ ...prev, [key]: undefined }));
  };

  const submitStep2 = () => {
    const parsed = step2Schema.safeParse(step2);
    if (!parsed.success) {
      const errs: FieldErrors<Step2Data> = {};
      parsed.error.errors.forEach((e) => {
        const k = e.path[0] as keyof Step2Data;
        if (!errs[k]) errs[k] = e.message;
      });
      setErrors2(errs);
      return;
    }
    setStep(3);
  };

  // ── Step 3 ──
  const submitStep3 = () => {
    const parsed = step3Schema.safeParse({
      acceptCgu: step3.acceptCgu || undefined,
      acceptCash: step3.acceptCash || undefined,
    });
    if (!parsed.success) {
      const errs: FieldErrors<Step3Data> = {};
      parsed.error.errors.forEach((e) => {
        const k = e.path[0] as keyof Step3Data;
        if (!errs[k]) errs[k] = e.message;
      });
      setErrors3(errs);
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 1200);
  };

  // ── Succes ──
  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-gray-50">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 max-w-md w-full text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto">
            <CheckCircle2 size={36} className="text-green-600" />
          </div>
          <h1 className="font-display font-bold text-2xl text-gray-900">
            Candidature envoyee !
          </h1>
          <p className="text-gray-600 text-sm">
            Notre equipe va examiner votre demande et vous contactera sous{" "}
            <strong>48 heures</strong> par email et par telephone.
          </p>
          <div className="bg-brand-orange/5 rounded-xl p-4 text-sm text-gray-700 text-left space-y-1">
            <p>
              <span className="font-semibold">Boutique :</span> {step1.shopName}
            </p>
            <p>
              <span className="font-semibold">Contact :</span> {step2.fullName}
            </p>
            <p>
              <span className="font-semibold">Email :</span> {step2.email}
            </p>
          </div>
          <Link href="/">
            <Button variant="primary" className="w-full mt-2">
              Retour a l'accueil
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 md:py-12">
      <div className="max-w-lg mx-auto">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/">
            <span className="font-display font-extrabold text-2xl text-brand-navy">Le Super<span className="text-brand-orange"> Prix.</span></span>
          </Link>
          <div className="mt-2 flex items-center justify-center gap-1.5">
            <Store size={16} className="text-gray-500" />
            <p className="text-sm text-gray-600 font-medium">Espace Vendeur — Inscription</p>
          </div>
        </div>

        {/* Barre de progression */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            {STEP_LABELS.map((label, i) => {
              const stepNum = (i + 1) as 1 | 2 | 3;
              const isCompleted = step > stepNum;
              const isActive = step === stepNum;
              return (
                <div key={label} className="flex flex-col items-center flex-1">
                  <div
                    className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors",
                      isCompleted
                        ? "bg-brand-orange text-white"
                        : isActive
                        ? "bg-brand-orange text-white ring-4 ring-brand-orange/20"
                        : "bg-gray-200 text-gray-500"
                    )}
                  >
                    {isCompleted ? <CheckCircle2 size={16} /> : stepNum}
                  </div>
                  <p
                    className={cn(
                      "mt-1 text-xs font-medium",
                      isActive ? "text-brand-orange" : "text-gray-400"
                    )}
                  >
                    {label}
                  </p>
                </div>
              );
            })}
          </div>
          <div className="relative h-1.5 bg-gray-200 rounded-full mt-1">
            <div
              className="absolute left-0 top-0 h-full bg-brand-orange rounded-full transition-all duration-300"
              style={{ width: `${((step - 1) / 2) * 100}%` }}
            />
          </div>
        </div>

        {/* Card formulaire */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          {/* ── STEP 1 ── */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display font-bold text-xl text-gray-900">
                  Informations boutique
                </h2>
                <p className="text-sm text-gray-500 mt-0.5">
                  Presentez votre boutique aux acheteurs
                </p>
              </div>

              <div>
                <label htmlFor="shopName" className="block text-sm font-semibold text-gray-700 mb-1">
                  Nom de la boutique <span className="text-red-500">*</span>
                </label>
                <input
                  id="shopName"
                  type="text"
                  value={step1.shopName}
                  onChange={(e) => handleStep1Change("shopName", e.target.value)}
                  placeholder="Ex : Tech Abidjan Pro"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange transition"
                />
                {errors1.shopName && (
                  <p className="mt-1 text-xs text-red-500">{errors1.shopName}</p>
                )}
              </div>

              <div>
                <label htmlFor="shopDesc" className="block text-sm font-semibold text-gray-700 mb-1">
                  Description de la boutique <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="shopDesc"
                  rows={3}
                  value={step1.shopDescription}
                  onChange={(e) => handleStep1Change("shopDescription", e.target.value)}
                  placeholder="Decrivez ce que vous vendez..."
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange transition resize-none"
                />
                {errors1.shopDescription && (
                  <p className="mt-1 text-xs text-red-500">{errors1.shopDescription}</p>
                )}
              </div>

              <div>
                <label htmlFor="mainCategory" className="block text-sm font-semibold text-gray-700 mb-1">
                  Categorie principale <span className="text-red-500">*</span>
                </label>
                <select
                  id="mainCategory"
                  value={step1.mainCategory}
                  onChange={(e) => handleStep1Change("mainCategory", e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange transition bg-white"
                >
                  <option value="">Choisir une categorie...</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {cat.icon} {cat.name}
                    </option>
                  ))}
                </select>
                {errors1.mainCategory && (
                  <p className="mt-1 text-xs text-red-500">{errors1.mainCategory}</p>
                )}
              </div>

              <div>
                <label htmlFor="city" className="block text-sm font-semibold text-gray-700 mb-1">
                  Ville principale <span className="text-red-500">*</span>
                </label>
                <select
                  id="city"
                  value={step1.city}
                  onChange={(e) => handleStep1Change("city", e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange transition bg-white"
                >
                  <option value="">Choisir une ville...</option>
                  {CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
                {errors1.city && <p className="mt-1 text-xs text-red-500">{errors1.city}</p>}
              </div>

              <Button variant="primary" className="w-full" onClick={submitStep1}>
                Continuer
                <ChevronRight size={16} />
              </Button>
            </div>
          )}

          {/* ── STEP 2 ── */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display font-bold text-xl text-gray-900">
                  Informations personnelles
                </h2>
                <p className="text-sm text-gray-500 mt-0.5">
                  Vos coordonnees de contact professionnel
                </p>
              </div>

              <div>
                <label htmlFor="fullName" className="block text-sm font-semibold text-gray-700 mb-1">
                  Nom complet <span className="text-red-500">*</span>
                </label>
                <input
                  id="fullName"
                  type="text"
                  value={step2.fullName}
                  onChange={(e) => handleStep2Change("fullName", e.target.value)}
                  placeholder="Ex : Kouassi Jean-Baptiste"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange transition"
                />
                {errors2.fullName && (
                  <p className="mt-1 text-xs text-red-500">{errors2.fullName}</p>
                )}
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-1">
                  Email professionnel <span className="text-red-500">*</span>
                </label>
                <input
                  id="email"
                  type="email"
                  value={step2.email}
                  onChange={(e) => handleStep2Change("email", e.target.value)}
                  placeholder="votreboutique@email.com"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange transition"
                />
                {errors2.email && (
                  <p className="mt-1 text-xs text-red-500">{errors2.email}</p>
                )}
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-semibold text-gray-700 mb-1">
                  Telephone <span className="text-red-500">*</span>
                </label>
                <input
                  id="phone"
                  type="tel"
                  value={step2.phone}
                  onChange={(e) => handleStep2Change("phone", e.target.value)}
                  placeholder="+225 07 00 00 00"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange transition"
                />
                {errors2.phone && (
                  <p className="mt-1 text-xs text-red-500">{errors2.phone}</p>
                )}
              </div>

              <div>
                <label htmlFor="idType" className="block text-sm font-semibold text-gray-700 mb-1">
                  Piece d'identite <span className="text-red-500">*</span>
                </label>
                <select
                  id="idType"
                  value={step2.idType}
                  onChange={(e) => handleStep2Change("idType", e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange transition bg-white"
                >
                  <option value="">Choisir le type...</option>
                  {ID_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                {errors2.idType && (
                  <p className="mt-1 text-xs text-red-500">{errors2.idType}</p>
                )}
              </div>

              <div className="flex gap-3 pt-1">
                <Button
                  variant="ghost"
                  className="flex-1"
                  onClick={() => setStep(1)}
                >
                  <ChevronLeft size={16} />
                  Retour
                </Button>
                <Button variant="primary" className="flex-1" onClick={submitStep2}>
                  Continuer
                  <ChevronRight size={16} />
                </Button>
              </div>
            </div>
          )}

          {/* ── STEP 3 ── */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display font-bold text-xl text-gray-900">
                  Récapitulatif & Validation
                </h2>
                <p className="text-sm text-gray-500 mt-0.5">
                  Verifiez vos informations avant de soumettre
                </p>
              </div>

              {/* Recap */}
              <div className="bg-gray-50 rounded-xl p-4 text-sm space-y-2 text-gray-700">
                <div className="flex justify-between">
                  <span className="text-gray-500">Boutique</span>
                  <span className="font-semibold">{step1.shopName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Categorie</span>
                  <span className="font-semibold">{step1.mainCategory}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Ville</span>
                  <span className="font-semibold">{step1.city}</span>
                </div>
                <div className="h-px bg-gray-200 my-1" />
                <div className="flex justify-between">
                  <span className="text-gray-500">Contact</span>
                  <span className="font-semibold">{step2.fullName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Email</span>
                  <span className="font-semibold text-xs">{step2.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Telephone</span>
                  <span className="font-semibold">{step2.phone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Piece d'identite</span>
                  <span className="font-semibold">{step2.idType}</span>
                </div>
              </div>

              {/* Checkboxes */}
              <div className="space-y-3">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={step3.acceptCgu}
                    onChange={(e) =>
                      setStep3((prev) => ({ ...prev, acceptCgu: e.target.checked }))
                    }
                    className="mt-0.5 w-4 h-4 accent-brand-orange flex-shrink-0"
                  />
                  <span className="text-sm text-gray-700">
                    J'accepte les{" "}
                    <Link href="/aide" className="text-brand-orange underline">
                      conditions générales de vente Le Super Prix
                    </Link>
                  </span>
                </label>
                {errors3.acceptCgu && (
                  <p className="text-xs text-red-500">{errors3.acceptCgu}</p>
                )}

                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={step3.acceptCash}
                    onChange={(e) =>
                      setStep3((prev) => ({ ...prev, acceptCash: e.target.checked }))
                    }
                    className="mt-0.5 w-4 h-4 accent-brand-orange flex-shrink-0"
                  />
                  <span className="text-sm text-gray-700">
                    Je comprends que les paiements sont en{" "}
                    <strong>cash à la livraison uniquement</strong> — aucun paiement en ligne.
                  </span>
                </label>
                {errors3.acceptCash && (
                  <p className="text-xs text-red-500">{errors3.acceptCash}</p>
                )}
              </div>

              <div className="flex gap-3 pt-1">
                <Button
                  variant="ghost"
                  className="flex-1"
                  onClick={() => setStep(2)}
                >
                  <ChevronLeft size={16} />
                  Retour
                </Button>
                <Button
                  variant="primary"
                  className="flex-1"
                  loading={loading}
                  onClick={submitStep3}
                >
                  Soumettre ma candidature
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Lien connexion */}
        <p className="text-center text-sm text-gray-500 mt-5">
          Deja inscrit comme vendeur ?{" "}
          <Link href="/connexion" className="text-brand-orange font-semibold hover:underline">
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}
