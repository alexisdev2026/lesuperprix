# Checkout — Intégration Backend Réelle Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Aligner le flux checkout (3 étapes + confirmation) sur le contrat réel du backend `ofonanci-api` : connexion obligatoire, adresses sauvegardées via `usersApi`, synchronisation du panier serveur, création de commande via `ordersApi.create({ addressId, shippingMode, couponCode })`, et affichage de la commande réelle sur la page de confirmation.

**Architecture:** Chaque étape du checkout continue de relayer son état via `sessionStorage`, mais le format des clés change : `checkout-address` contient désormais `addressId` (plus de prénom/nom), `checkout-shipping` contient `shippingMode` aligné sur l'enum backend `STANDARD|EXPRESS|RELAY`, et `checkout-order` contient la commande réelle créée côté serveur (`id`, `total`, `status`). L'étape 1 ajoute un guard d'authentification (`/connexion?redirect=/checkout`) et permet de choisir une adresse existante ou d'en créer une via `usersApi.createAddress`. L'étape 3 synchronise le panier local vers le panier serveur (`cartApi.clear` + `cartApi.add`) puis appelle `ordersApi.create`. La page de confirmation lit la commande réelle au lieu de générer un faux numéro.

**Tech Stack:** Next.js 14 App Router, TypeScript strict, Zustand (`useCartStore`, `useAuthStore`), Zod, `lib/api.ts` (`usersApi`, `cartApi`, `ordersApi`), Tailwind CSS, `@/lib/icons` (réexports `react-icons/hi2`).

**Spec de référence:** `docs/superpowers/specs/2026-06-14-checkout-backend-integration-design.md`

---

## Task 1: `/connexion` — support du paramètre `?redirect=`

**Files:**
- Modify: `app/connexion/page.tsx`

- [ ] **Step 1: Ajouter les imports `Suspense` et `useSearchParams`**

Edit `app/connexion/page.tsx:3-5`:

```tsx
// AVANT
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
```

```tsx
// APRÈS
import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
```

- [ ] **Step 2: Renommer le composant en `ConnexionForm`, lire `redirect`, l'utiliser dans le `useEffect` de redirection**

Edit `app/connexion/page.tsx:27-39`:

```tsx
// AVANT
export default function ConnexionPage() {
  const router = useRouter();
  const { setUser, user, isAuthenticated } = useAuthStore((s) => ({
    setUser:         s.setUser,
    user:            s.user,
    isAuthenticated: s.isAuthenticated,
  }));

  useEffect(() => {
    if (isAuthenticated() && user) {
      router.replace(redirectByRole(user.role));
    }
  }, [isAuthenticated, user, router]);
```

```tsx
// APRÈS
function ConnexionForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect");
  const { setUser, user, isAuthenticated } = useAuthStore((s) => ({
    setUser:         s.setUser,
    user:            s.user,
    isAuthenticated: s.isAuthenticated,
  }));

  useEffect(() => {
    if (isAuthenticated() && user) {
      router.replace(redirect ?? redirectByRole(user.role));
    }
  }, [isAuthenticated, user, router, redirect]);
```

- [ ] **Step 3: Après login réussi, rediriger vers `redirect` si présent**

Edit `app/connexion/page.tsx:70-72`:

```tsx
// AVANT
      const response = await authApi.login(result.data.email, result.data.password);
      setUser(response.user as User, response.accessToken, response.refreshToken);
      router.push("/compte");
```

```tsx
// APRÈS
      const response = await authApi.login(result.data.email, result.data.password);
      setUser(response.user as User, response.accessToken, response.refreshToken);
      router.push(redirect ?? "/compte");
```

- [ ] **Step 4: Propager `redirect` vers `/inscription`, fermer `ConnexionForm`, ajouter le wrapper `<Suspense>`**

Edit `app/connexion/page.tsx:196-211` (fin du fichier) :

```tsx
// AVANT
          {/* Register link */}
          <p className="text-center text-sm font-sans text-gray-600">
            Pas encore de compte ?{" "}
            <Link
              href="/inscription"
              className="text-brand-orange font-semibold hover:underline"
            >
              S'inscrire
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
```

```tsx
// APRÈS
          {/* Register link */}
          <p className="text-center text-sm font-sans text-gray-600">
            Pas encore de compte ?{" "}
            <Link
              href={redirect ? `/inscription?redirect=${encodeURIComponent(redirect)}` : "/inscription"}
              className="text-brand-orange font-semibold hover:underline"
            >
              S'inscrire
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function ConnexionPage() {
  return (
    <Suspense fallback={null}>
      <ConnexionForm />
    </Suspense>
  );
}
```

- [ ] **Step 5: Vérifier la compilation TypeScript**

Run: `npx tsc --noEmit`
Expected: aucune nouvelle erreur sur `app/connexion/page.tsx`

- [ ] **Step 6: Commit**

```bash
git add app/connexion/page.tsx
git commit -m "feat(connexion): support redirect param after login"
```

---

## Task 2: `/inscription` — support du paramètre `?redirect=`

**Files:**
- Modify: `app/inscription/page.tsx`

- [ ] **Step 1: Ajouter les imports `Suspense` et `useSearchParams`**

Edit `app/inscription/page.tsx:3-5`:

```tsx
// AVANT
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
```

```tsx
// APRÈS
import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
```

- [ ] **Step 2: Renommer le composant en `InscriptionForm`, lire `redirect`, l'utiliser dans le `useEffect` de redirection**

Edit `app/inscription/page.tsx:34-47`:

```tsx
// AVANT
export default function InscriptionPage() {
  const router = useRouter();
  const { setUser, user, isAuthenticated } = useAuthStore((s) => ({
    setUser:         s.setUser,
    user:            s.user,
    isAuthenticated: s.isAuthenticated,
  }));

  useEffect(() => {
    if (isAuthenticated() && user) {
      const dest = user.role === "ADMIN" ? "/admin" : user.role === "VENDOR" ? "/vendeur" : "/compte";
      router.replace(dest);
    }
  }, [isAuthenticated, user, router]);
```

```tsx
// APRÈS
function InscriptionForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect");
  const { setUser, user, isAuthenticated } = useAuthStore((s) => ({
    setUser:         s.setUser,
    user:            s.user,
    isAuthenticated: s.isAuthenticated,
  }));

  useEffect(() => {
    if (isAuthenticated() && user) {
      const dest = user.role === "ADMIN" ? "/admin" : user.role === "VENDOR" ? "/vendeur" : "/compte";
      router.replace(redirect ?? dest);
    }
  }, [isAuthenticated, user, router, redirect]);
```

- [ ] **Step 3: Après inscription réussie, rediriger vers `redirect` si présent**

Edit `app/inscription/page.tsx:92-93`:

```tsx
// AVANT
      setUser(response.user as User, response.accessToken, response.refreshToken);
      router.push("/compte");
```

```tsx
// APRÈS
      setUser(response.user as User, response.accessToken, response.refreshToken);
      router.push(redirect ?? "/compte");
```

- [ ] **Step 4: Propager `redirect` vers `/connexion`, fermer `InscriptionForm`, ajouter le wrapper `<Suspense>`**

Edit `app/inscription/page.tsx:315-330` (fin du fichier) :

```tsx
// AVANT
          {/* Login link */}
          <p className="text-center text-sm font-sans text-gray-600">
            Déjà un compte ?{" "}
            <Link
              href="/connexion"
              className="text-brand-orange font-semibold hover:underline"
            >
              Se connecter
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
```

```tsx
// APRÈS
          {/* Login link */}
          <p className="text-center text-sm font-sans text-gray-600">
            Déjà un compte ?{" "}
            <Link
              href={redirect ? `/connexion?redirect=${encodeURIComponent(redirect)}` : "/connexion"}
              className="text-brand-orange font-semibold hover:underline"
            >
              Se connecter
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function InscriptionPage() {
  return (
    <Suspense fallback={null}>
      <InscriptionForm />
    </Suspense>
  );
}
```

- [ ] **Step 5: Vérifier la compilation TypeScript**

Run: `npx tsc --noEmit`
Expected: aucune nouvelle erreur sur `app/inscription/page.tsx`

- [ ] **Step 6: Commit**

```bash
git add app/inscription/page.tsx
git commit -m "feat(inscription): support redirect param after registration"
```

---

## Task 3: `/checkout` (Étape 1 — Adresse) — guard auth + adresses sauvegardées

**Files:**
- Modify: `app/checkout/page.tsx`

- [ ] **Step 1: Imports + schema — retirer `firstName`/`lastName`, ajouter les imports nécessaires**

Edit `app/checkout/page.tsx:1-25`:

```tsx
// AVANT
"use client";

import { useState, ReactNode } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { z } from "zod";
import { MapPin, ChevronRight, Home, Briefcase, MoreHorizontal } from "@/lib/icons";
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
```

```tsx
// APRÈS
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
```

- [ ] **Step 2: `LABEL_OPTIONS` — utiliser `NewAddressForm`, ajouter le helper `labelIcon`**

Edit `app/checkout/page.tsx:45-51`:

```tsx
// AVANT
const LABEL_OPTIONS: Array<{ value: AddressForm["label"]; icon: ReactNode; label: string }> = [
  { value: "Maison", icon: <Home size={16} />, label: "Maison" },
  { value: "Bureau", icon: <Briefcase size={16} />, label: "Bureau" },
  { value: "Autre", icon: <MoreHorizontal size={16} />, label: "Autre" },
];

function OrderStepHeader({ step }: { step: number }) {
```

```tsx
// APRÈS
const LABEL_OPTIONS: Array<{ value: NewAddressForm["label"]; icon: ReactNode; label: string }> = [
  { value: "Maison", icon: <Home size={16} />, label: "Maison" },
  { value: "Bureau", icon: <Briefcase size={16} />, label: "Bureau" },
  { value: "Autre", icon: <MoreHorizontal size={16} />, label: "Autre" },
];

function labelIcon(label: string): ReactNode {
  return LABEL_OPTIONS.find((o) => o.value === label)?.icon ?? <MapPin size={16} />;
}

function OrderStepHeader({ step }: { step: number }) {
```

- [ ] **Step 3: État du composant — guard auth, adresses sauvegardées, formulaire sans prénom/nom**

Edit `app/checkout/page.tsx:100-160` (du début de `export default function CheckoutAddressPage()` jusqu'à la fin de `handleContinue`) :

```tsx
// AVANT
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
```

```tsx
// APRÈS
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
```

- [ ] **Step 4: JSX — remplacer le formulaire unique par la sélection d'adresses sauvegardées + formulaire conditionnel**

Edit `app/checkout/page.tsx:167-359` (le bloc `{/* Left — Form */}` jusqu'à la fermeture de `<div className="flex-1">`) :

```tsx
// AVANT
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
```

```tsx
// APRÈS
        {/* Left — Adresse */}
        <div className="flex-1">
          <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-6">
              <MapPin size={20} className="text-brand-orange" />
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
                              ? "border-brand-orange bg-orange-50"
                              : "border-gray-100 hover:border-gray-300 bg-white"
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div
                              className={`mt-0.5 flex-shrink-0 p-2 rounded-lg ${
                                isSelected ? "text-brand-orange bg-orange-100" : "text-gray-400 bg-gray-100"
                              }`}
                            >
                              {labelIcon(addr.label)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <p className={`font-semibold text-sm font-sans ${isSelected ? "text-brand-orange" : "text-gray-800"}`}>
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
                              <CheckCircle size={18} className="text-brand-orange flex-shrink-0" />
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
                      className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-gray-200 rounded-xl p-3 text-sm font-semibold text-gray-500 font-sans hover:border-brand-orange hover:text-brand-orange transition-colors"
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
                        className="text-xs text-brand-orange font-semibold font-sans hover:underline"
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

                    {/* Default checkbox */}
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isDefault}
                        onChange={(e) => setIsDefault(e.target.checked)}
                        className="w-4 h-4 accent-brand-orange"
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
```

- [ ] **Step 5: Vérifier la compilation TypeScript**

Run: `npx tsc --noEmit`
Expected: aucune erreur sur `app/checkout/page.tsx` (vérifier en particulier qu'aucune référence résiduelle à `AddressForm`, `saveDefault`, `form.firstName`/`form.lastName` ne subsiste)

- [ ] **Step 6: Commit**

```bash
git add app/checkout/page.tsx
git commit -m "feat(checkout): auth guard + adresses sauvegardées via usersApi"
```

---

## Task 4: `/checkout/livraison` (Étape 2) — aligner sur les `shippingMode` backend

**Files:**
- Modify: `app/checkout/livraison/page.tsx`

- [ ] **Step 1: Aligner `SHIPPING_OPTIONS` sur `STANDARD | EXPRESS | RELAY` (RELAY passe de 500 à 1000)**

Edit `app/checkout/livraison/page.tsx:19-44`:

```tsx
// AVANT
const SHIPPING_OPTIONS: ShippingOption[] = [
  {
    id: "standard",
    label: "Livraison Standard",
    delay: "2-3 jours ouvrés",
    price: 1500,
    description: "Abidjan et communes",
    icon: <Truck size={22} />,
  },
  {
    id: "express",
    label: "Livraison Express",
    delay: "Aujourd'hui si commande avant 14h",
    price: 3500,
    description: "Abidjan uniquement",
    icon: <Zap size={22} />,
  },
  {
    id: "pickup",
    label: "Point Relais",
    delay: "24h",
    price: 500,
    description: "Retirez chez un partenaire près de chez vous",
    icon: <MapPin size={22} />,
  },
];
```

```tsx
// APRÈS
const SHIPPING_OPTIONS: ShippingOption[] = [
  {
    id: "STANDARD",
    label: "Livraison Standard",
    delay: "2-3 jours ouvrés",
    price: 1500,
    description: "Abidjan et communes",
    icon: <Truck size={22} />,
  },
  {
    id: "EXPRESS",
    label: "Livraison Express",
    delay: "Aujourd'hui si commande avant 14h",
    price: 3500,
    description: "Abidjan uniquement",
    icon: <Zap size={22} />,
  },
  {
    id: "RELAY",
    label: "Point Relais",
    delay: "24h",
    price: 1000,
    description: "Retirez chez un partenaire près de chez vous",
    icon: <MapPin size={22} />,
  },
];
```

- [ ] **Step 2: Initialiser `selectedId` sur `"STANDARD"`, corriger la règle de gratuité (uniquement `STANDARD`), et sauver `shippingMode`**

Edit `app/checkout/livraison/page.tsx:106-123`:

```tsx
// AVANT
  const [selectedId, setSelectedId] = useState("standard");

  const selectedOption = SHIPPING_OPTIONS.find((o) => o.id === selectedId)!;
  const shippingPrice = isFreeShipping ? 0 : selectedOption.price;
  const total = subtotal + shippingPrice - discount;

  const handleContinue = () => {
    sessionStorage.setItem(
      "checkout-shipping",
      JSON.stringify({
        id: selectedOption.id,
        label: selectedOption.label,
        delay: selectedOption.delay,
        price: shippingPrice,
      })
    );
    router.push("/checkout/recapitulatif");
  };
```

```tsx
// APRÈS
  const [selectedId, setSelectedId] = useState("STANDARD");

  const selectedOption = SHIPPING_OPTIONS.find((o) => o.id === selectedId)!;
  const shippingPrice = isFreeShipping && selectedOption.id === "STANDARD" ? 0 : selectedOption.price;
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
```

- [ ] **Step 3: Préciser dans le bandeau de gratuité qu'il s'agit de la livraison standard**

Edit `app/checkout/livraison/page.tsx:140-147`:

```tsx
// AVANT
            {isFreeShipping && (
              <div className="mb-5 bg-[#E8F5E9] border border-[#A5D6A7] rounded-lg px-4 py-2.5 flex items-center gap-2">
                <CheckCircle size={16} className="text-brand-cash flex-shrink-0" />
                <p className="text-sm font-semibold text-brand-cash font-sans">
                  Livraison gratuite — votre commande dépasse {formatFCFA(FREE_THRESHOLD)}
                </p>
              </div>
            )}
```

```tsx
// APRÈS
            {isFreeShipping && (
              <div className="mb-5 bg-[#E8F5E9] border border-[#A5D6A7] rounded-lg px-4 py-2.5 flex items-center gap-2">
                <CheckCircle size={16} className="text-brand-cash flex-shrink-0" />
                <p className="text-sm font-semibold text-brand-cash font-sans">
                  Livraison standard gratuite — votre commande dépasse {formatFCFA(FREE_THRESHOLD)}
                </p>
              </div>
            )}
```

- [ ] **Step 4: Le prix affiché par option ne devient gratuit que pour `STANDARD`**

Edit `app/checkout/livraison/page.tsx:151`:

```tsx
// AVANT
                const effectivePrice = isFreeShipping ? 0 : option.price;
```

```tsx
// APRÈS
                const effectivePrice = isFreeShipping && option.id === "STANDARD" ? 0 : option.price;
```

- [ ] **Step 5: Vérifier la compilation TypeScript**

Run: `npx tsc --noEmit`
Expected: aucune erreur sur `app/checkout/livraison/page.tsx`

- [ ] **Step 6: Commit**

```bash
git add app/checkout/livraison/page.tsx
git commit -m "feat(checkout-livraison): aligner shippingMode et règle de gratuité sur le backend"
```

---

## Task 5: `/checkout/recapitulatif` (Étape 3) — sync panier + création de commande réelle

**Files:**
- Modify: `app/checkout/recapitulatif/page.tsx`

- [ ] **Step 1: Imports + interfaces — `SavedAddress`/`SavedShipping` alignées sur les nouvelles clés sessionStorage, ajout `OrderResponse`**

Edit `app/checkout/recapitulatif/page.tsx:13-34`:

```tsx
// AVANT
import { useCartStore } from "@/store/cart";
import { useAuthStore } from "@/store/auth";
import { ordersApi } from "@/lib/api";
import { formatFCFA, cn } from "@/lib/utils";
import Button from "@/components/ui/Button";

interface SavedAddress {
  firstName: string;
  lastName: string;
  phone: string;
  commune: string;
  quartier: string;
  instructions?: string;
  label: string;
}

interface SavedShipping {
  id: string;
  label: string;
  delay: string;
  price: number;
}
```

```tsx
// APRÈS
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
```

- [ ] **Step 2: État du composant — rediriger si flux incomplet, réécrire `handleConfirm` (sync panier + création commande réelle)**

Edit `app/checkout/recapitulatif/page.tsx:85-140`:

```tsx
// AVANT
export default function CheckoutRecapPage() {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore((s) => s.subtotal());
  const discount = useCartStore((s) => s.discount);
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
    if (savedAddress) setAddress(JSON.parse(savedAddress));
    if (savedShipping) setShipping(JSON.parse(savedShipping));
  }, []);

  const shippingPrice = shipping?.price ?? 1500;
  const total = subtotal + shippingPrice - discount;

  const handleConfirm = async () => {
    setLoading(true);
    setApiError("");
    try {
      await ordersApi.create(token ?? "", {
        items: items.map((i) => ({
          productId: i.product.id,
          quantity: i.quantity,
          unitPrice: i.product.price,
        })),
        address,
        shipping,
        paymentMethod: "CASH",
        subtotal,
        shippingPrice,
        discount,
        total,
      });
    } catch {
      // Backend not available — continue gracefully
    } finally {
      sessionStorage.setItem("checkout-total", String(total));
      clearCart();
      setLoading(false);
      router.push("/checkout/confirmation");
    }
  };

  if (items.length === 0 && !loading) {
    router.push("/");
    return null;
  }
```

```tsx
// APRÈS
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
```

- [ ] **Step 3: Récap adresse — afficher le libellé de l'adresse au lieu de prénom/nom**

Edit `app/checkout/recapitulatif/page.tsx:166-177`:

```tsx
// AVANT
              <div className="text-sm font-sans text-gray-700 space-y-0.5">
                <p className="font-semibold">
                  {address.firstName} {address.lastName}
                </p>
                <p className="text-gray-500">{address.phone}</p>
                <p>
                  {address.quartier}, {address.commune}
                </p>
                {address.instructions && (
                  <p className="text-gray-400 italic">{address.instructions}</p>
                )}
              </div>
```

```tsx
// APRÈS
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
```

- [ ] **Step 4: Vérifier la compilation TypeScript**

Run: `npx tsc --noEmit`
Expected: aucune erreur sur `app/checkout/recapitulatif/page.tsx` (c'était l'erreur TS2353 d'origine — elle doit disparaître)

- [ ] **Step 5: Commit**

```bash
git add app/checkout/recapitulatif/page.tsx
git commit -m "feat(checkout-recap): sync panier serveur + création commande via ordersApi"
```

---

## Task 6: `/checkout/confirmation` — afficher la commande réelle

**Files:**
- Modify: `app/checkout/confirmation/page.tsx`

- [ ] **Step 1: Lire `checkout-order` depuis sessionStorage, rediriger vers `/` si absent, dériver `orderId`/`total` de la commande réelle**

Edit `app/checkout/confirmation/page.tsx:1-20`:

```tsx
// AVANT
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle, Copy, Check, Truck, MessageSquare } from "@/lib/icons";
import { formatFCFA } from "@/lib/utils";
import Button from "@/components/ui/Button";

export default function ConfirmationPage() {
  const [total, setTotal] = useState(0);
  const [orderId] = useState(() => `#OFO-${Date.now().toString().slice(-6)}`);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const saved = sessionStorage.getItem("checkout-total");
    if (saved) {
      setTotal(Number(saved));
      sessionStorage.removeItem("checkout-total");
    }
  }, []);
```

```tsx
// APRÈS
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CheckCircle, Copy, Check, Truck, MessageSquare } from "@/lib/icons";
import { formatFCFA } from "@/lib/utils";
import Button from "@/components/ui/Button";

interface ConfirmedOrder {
  id: string;
  total: number;
  status: string;
}

export default function ConfirmationPage() {
  const router = useRouter();
  const [order, setOrder] = useState<ConfirmedOrder | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const saved = sessionStorage.getItem("checkout-order");
    if (!saved) {
      router.push("/");
      return;
    }
    setOrder(JSON.parse(saved));
    sessionStorage.removeItem("checkout-order");
  }, [router]);

  if (!order) return null;

  const orderId = `#OFO-${order.id.slice(0, 8).toUpperCase()}`;
  const total = order.total;
```

- [ ] **Step 2: Vérifier la compilation TypeScript**

Run: `npx tsc --noEmit`
Expected: aucune erreur sur `app/checkout/confirmation/page.tsx`. Le reste du fichier (`handleCopy`, JSX) utilise déjà `orderId` et `total` qui restent valides en tant que `const` dérivées de `order`.

- [ ] **Step 3: Commit**

```bash
git add app/checkout/confirmation/page.tsx
git commit -m "feat(checkout-confirmation): afficher la commande réelle au lieu d'un numéro factice"
```

---

## Vérification finale

- [ ] **Step 1: Type-check global**

Run: `npx tsc --noEmit`
Expected: 0 erreur (l'erreur TS2353 initiale dans `recapitulatif/page.tsx` a disparu, et aucune nouvelle erreur n'a été introduite)

- [ ] **Step 2: Test manuel du parcours complet**

Run: `npm run dev`

Dans le navigateur :
1. Vider `localStorage`/`sessionStorage` (ou navigation privée), ajouter un produit au panier, cliquer "Commander" → doit rediriger vers `/connexion?redirect=/checkout`.
2. Se connecter (ou créer un compte via le lien qui propage `?redirect=`) → doit revenir sur `/checkout`.
3. Étape 1 :
   - Si aucune adresse enregistrée : le formulaire s'affiche directement (sans champs Prénom/Nom). Le remplir et cliquer "Continuer" → une adresse est créée via `POST /users/addresses`.
   - Si des adresses existent : elles s'affichent en cartes sélectionnables, la adresse par défaut est présélectionnée. Le bouton "+ Ajouter une nouvelle adresse" révèle le formulaire.
4. Étape 2 : choisir "Livraison Standard" / "Express" / "Point Relais" — vérifier que seul Standard passe à "Gratuit" quand le sous-total ≥ 5000 FCFA, et que "Point Relais" affiche 1 000 FCFA.
5. Étape 3 : cliquer "Confirmer ma commande" → le panier serveur est synchronisé puis `POST /orders` est appelé. En cas d'erreur backend (ex. stock insuffisant), le message d'erreur français du backend s'affiche et le panier local n'est pas vidé.
6. Étape Confirmation : le numéro de commande affiché est `#OFO-<8 premiers caractères de l'UUID en majuscules>` et le total correspond au total calculé côté serveur.
7. Recharger `/checkout/confirmation` directement (sans `checkout-order` en session) → doit rediriger vers `/`.

---

