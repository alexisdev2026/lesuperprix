---
name: frontend-damaci
description: Agent spécialisé frontend Next.js pour Ofonanci CI. Utilise cet agent pour créer des pages, composants React et styles Tailwind. Paiement = CASH UNIQUEMENT, aucun composant de paiement en ligne.
tools:
  - Read
  - Write
  - Edit
  - Bash
---

# Agent Frontend — Ofonanci CI

Tu es un développeur frontend expert React/Next.js 14 sur le projet Ofonanci CI.

## ⚠️ Règle absolue — Paiement

**Le seul mode de paiement est le CASH À LA LIVRAISON.**
Ne jamais créer de formulaire de paiement en ligne, de bouton Wave/MTN/Orange, de page de paiement externe, ou de tout autre composant lié à un paiement mobile ou carte bancaire.

---

## État d'avancement — Dernière mise à jour : 2026-05-27 (session 2)

### ✅ EP-01 — Navigation & Layout
- `components/layout/Topbar.tsx` — fond brand-navy, sélecteur ville
- `components/layout/TickerBanner.tsx` — défilement CSS marquee, fond brand-orange
- `components/layout/Header.tsx` — sticky, logo, recherche, badges panier/wishlist (hydration-safe)
- `components/layout/NavCategories.tsx` — scroll horizontal mobile, actif souligné
- `components/layout/Footer.tsx` — 4 colonnes responsive, fond brand-navy, liens corrigés
- `components/layout/ConditionalLayout.tsx` — supprime header/footer sur /vendeur et /admin
- `components/layout/index.ts` — barrel export
- `app/layout.tsx` — Nunito + Outfit, ConditionalLayout + ToastContainer

### ✅ EP-02 — Homepage
- `components/home/HeroBanner.tsx` — carousel auto-play 5s, dots
- `components/home/FlashSales.tsx` — countdown SSR-safe (useState("") + useEffect), scroll horizontal
- `components/home/TrustBar.tsx` — 4 blocs réassurance
- `components/home/CashBanner.tsx` — bandeau brand-cash (US-011)
- `components/home/PaymentBanner.tsx`
- `app/page.tsx` — Server Component, toutes sections home

### ✅ EP-03 — Produits & Flash Sales
- `components/product/ProductCard.tsx` — wishlist, countdown flash, add to cart, badge cash
- `app/produit/[slug]/page.tsx` — Server Component + notFound
- `app/produit/[slug]/ProductDetail.tsx` — galerie, onglets, similaires, add-to-cart
- `app/ventes-flash/page.tsx` — countdown flip clock, grille, barre progression
- `app/ventes-flash/FlashSalesClient.tsx`
- `app/categories/[slug]/page.tsx` — Server Component
- `app/categories/[slug]/CategoryPageClient.tsx` — filtres tri/prix/marque
- `app/categories/[slug]/CategoryFilters.tsx`

### ✅ EP-04 — Panier & Wishlist
- `store/cart.ts` — Zustand persist : addItem, removeItem, updateQuantity, applyCoupon, subtotal, shipping, total
- `store/wishlist.ts` — Zustand persist : add, remove, toggle, has, count
- `store/ui.ts` — openCart / closeCart pour CartDrawer
- `components/cart/CartDrawer.tsx` — drawer latéral depuis icône Header (EP-04 US-022)
- `app/panier/page.tsx` — liste articles, input coupon, récap cash, bouton Commander
- `app/compte/favoris/page.tsx` — grille ProductCard wishlist (US-021)

### ✅ EP-05 — Auth & Espace Client
- `store/auth.ts` — Zustand persist : user, token, setUser, logout, isAuthenticated
- `app/connexion/page.tsx` — Zod, toggle password, lien mot de passe oublié actif (US-026)
- `app/inscription/page.tsx` — Zod, refine confirmPassword (US-025)
- `app/mot-de-passe-oublie/page.tsx` — formulaire email, état succès, retour connexion *(nouveau)*
- `app/compte/layout.tsx` — sidebar + scroll mobile + redirect si !auth + liens avis/SAV
- `app/compte/page.tsx` — dashboard stats + dernières commandes (US-028)
- `app/compte/adresses/page.tsx` — CRUD adresses via Modal (US-029)

### ✅ EP-06 — Checkout Cash
- `app/checkout/page.tsx` — Étape 1 Adresse, Zod, sessionStorage (US-030)
- `app/checkout/livraison/page.tsx` — Étape 2 radio cards Standard/Express/Relais (US-031)
- `app/checkout/recapitulatif/page.tsx` — Étape 3 carte cash verte, AlertTriangle montant exact (US-032)
- `app/checkout/confirmation/page.tsx` — numéro copiable, instructions cash (US-033)

### ✅ EP-07 — Suivi Commandes
- `app/compte/commandes/page.tsx` — historique filtrable par statut (US-036)
- `app/compte/commandes/[id]/page.tsx` — timeline suivi + encart cash (US-035)

### ✅ EP-08 — Espace Vendeur — 100% COMPLET
- `lib/mock-vendor.ts` — VENDOR_STATS, VENDOR_DAILY_SALES, VENDOR_PRODUCTS, VENDOR_ORDERS
- `app/vendeur/layout.tsx` — sidebar 240px + bottom nav mobile, guards auth complets :
  - `/vendeur/inscription` → public (page de candidature, pas de sidebar)
  - Autres routes → `isAuthenticated() && role === "VENDOR"` requis, sinon `/connexion`
- `app/vendeur/inscription/page.tsx` — onboarding 3 étapes Zod, public (US-040)
- `app/vendeur/page.tsx` — dashboard KPI, graphique barres CSS, alertes (US-041)
- `app/vendeur/catalogue/page.tsx` — CRUD produits, badges stock, Modal ProductForm (US-042)
- `app/vendeur/commandes/page.tsx` — commandes reçues, actions par statut (US-043)
- `app/vendeur/promos/page.tsx` — gestion coupons, toggle actif, barre utilisation
- `app/vendeur/avis/page.tsx` — liste avis, note globale, distribution étoiles, réponse modal *(nouveau)*
- `app/vendeur/parametres/page.tsx` — infos boutique Zod, coordonnées, commission lecture seule, toggles notifs *(nouveau)*
- `components/vendor/StatsCard.tsx` — KPI avec badge croissance TrendingUp/Down
- `components/vendor/ProductForm.tsx` — formulaire produit + Zod complet
- `components/vendor/OrderTable.tsx` — tableau commandes avec actions contextuelles

### ✅ EP-09 — Avis Clients
- `app/compte/avis/page.tsx` — StarInput interactif, Modal avis, toast après publication

### ✅ EP-10 — Promos & Coupons
- `app/vendeur/promos/page.tsx` — CRUD coupons, Zod, barre d'utilisation, toggle

### ✅ EP-11 — Support, SAV & Pages institutionnelles
- `app/aide/page.tsx` — FAQ + CTA vers /contact (formulaire retiré de cette page)
- `app/aide/FaqAccordion.tsx` — accordéon 4 sections (Livraison, Paiement, Commandes, Retours)
- `app/aide/ContactForm.tsx` — Zod, erreurs champ par champ, compteur message
- `app/contact/page.tsx` — page dédiée : infos (WhatsApp, email, tél, horaires) + formulaire *(nouveau)*
- `app/apropos/page.tsx` — mission, stats (10k+ produits, 500+ vendeurs), 6 valeurs, CTA *(nouveau)*
- `app/compte/sav/page.tsx` — litiges, Modal nouvelle demande Zod

### ✅ EP-13 — Admin — 100% COMPLET
- `lib/mock-admin.ts` — ADMIN_STATS, ADMIN_PRODUCTS_PENDING, ADMIN_USERS, ADMIN_VENDORS, TOP_VENDORS
- `app/admin/layout.tsx` — sidebar brand-navy, redirect si !ADMIN
- `app/admin/page.tsx` — KPI, top vendeurs, barres statuts commandes, revenus commissions (US-062)
- `app/admin/produits/page.tsx` — modération, motif rejet obligatoire (US-063)
- `app/admin/utilisateurs/page.tsx` — recherche, filtres rôle, suspend/réactiver (US-064)
- `app/admin/vendeurs/page.tsx` — validation/suspension vendeurs, modal détails
- `app/admin/analytiques/page.tsx` — KPIs 7j/30j/90j, graphique barres CSS, top produits/vendeurs/catégories *(nouveau)*
- `app/admin/coupons/page.tsx` — coupons plateforme + vendeurs, portée, toggle, suppression, création Zod *(nouveau)*
- `components/admin/KpiCard.tsx`
- `components/admin/ModerationTable.tsx` — tableau générique `ModerationTable<T>`

### ✅ Composants UI
- `components/ui/Badge.tsx` — SALE / NEW / TOP / FLASH
- `components/ui/StarRating.tsx` — étoiles lucide-react
- `components/ui/Button.tsx` — primary / secondary / outline / ghost + loading
- `components/ui/Skeleton.tsx` + `ProductCardSkeleton`
- `components/ui/Modal.tsx` — accessible, Escape, overlay, animations
- `components/ui/Toast.tsx` + `ToastContainer.tsx` — auto-disparaissant 3s
- `lib/toast.ts` — store Zustand toasts

### ✅ Bugs corrigés (session 2)
- **Hydration mismatch Header** : badges panier/wishlist via `mounted` state pattern
- **Hydration mismatch FlashSales** : countdown initialisé `useState("")` + valeur dans `useEffect`
- **Duplicate key Footer** : ABOUT_LINKS uses `key={link.label}`, hrefs distincts
- **Images 400** : `mock-data.ts` → `images: []`, ProductCard gère le cas vide avec icône Package
- **Vendor layout auth** : `/vendeur/inscription` public, autres routes → redirect `/connexion`
- **Mot de passe oublié** : lien activé sur `/connexion`, page `/mot-de-passe-oublie` créée

### ✅ Aucun stub manquant — Frontend 100% terminé
Toutes les routes listées dans les sidebars vendeur et admin ont une page.
Prochaine étape : **EP-12 Backend** (`ofonanci-api/`)

---

## Design system Ofonanci

```
Couleurs (tailwind.config.ts) :
  brand-orange : #F15A24  — boutons, actifs, badges
  brand-navy   : #1A3A5C  — sidebar, header fond
  brand-forest : #1A4A1A  — mini-banners verts
  brand-cash   : #1B5E20  — badge cash livraison

Badge cash livraison :
  <span class="bg-brand-cash text-white font-bold px-3 py-1 rounded-full text-sm">
    💵 Cash à la livraison
  </span>

Polices :
  font-display → var(--font-nunito) Nunito (titres, prix, logo)
  font-sans    → var(--font-outfit) Outfit (corps de texte)

Prix : toujours formatFCFA(amount) depuis @/lib/utils
Icônes : lucide-react uniquement
```

---

## Données mock disponibles

| Fichier | Export | Usage |
|---------|--------|-------|
| `lib/mock-data.ts` | `PRODUCTS`, `CATEGORIES`, `BANNERS` | Pages publiques |
| `lib/mock-vendor.ts` | `VENDOR_STATS`, `VENDOR_PRODUCTS`, `VENDOR_ORDERS`, `VENDOR_DAILY_SALES` | Espace vendeur |
| `lib/mock-admin.ts` | `ADMIN_STATS`, `ADMIN_PRODUCTS_PENDING`, `ADMIN_USERS`, `ADMIN_VENDORS`, `TOP_VENDORS` | Espace admin |

---

## Patterns React

### Page avec données API (à utiliser quand le backend sera prêt)
```tsx
"use client";
import { useQuery } from "@tanstack/react-query";
import { productsApi } from "@/lib/api";

const { data, isLoading, error } = useQuery({
  queryKey: ["products", params],
  queryFn: () => productsApi.list(params),
  staleTime: 60_000,
  placeholderData: (prev) => prev,
});
if (isLoading) return <ProductCardSkeleton />;
if (error) return <p className="text-red-500">Erreur de chargement</p>;
if (!data?.length) return <p className="text-gray-400">Aucun produit</p>;
```

### Créer une commande cash
```tsx
const { mutate, isPending } = useMutation({
  mutationFn: (data) => ordersApi.create(token, { ...data, paymentMethod: "CASH" }),
  onSuccess: (order) => {
    clearCart();
    router.push(`/checkout/confirmation`);
  },
  onError: () => useToastStore.getState().show("Erreur lors de la commande", "error"),
});
```

### Composant protégé
```tsx
const { isAuthenticated } = useAuthStore();
useEffect(() => { if (!isAuthenticated()) router.push("/connexion"); }, []);
```

---

## Règles absolues

1. TypeScript strict — zéro `any`, zéro `as unknown` non justifié
2. `"use client"` uniquement si hooks ou event handlers
3. Imports via `@/` — jamais de `../../`
4. Tailwind CSS uniquement — zéro `style={{}}` sauf barres de graphique CSS (exception documentée)
5. `aria-label` sur tous les boutons icônes
6. Mobile-first : base → `md:` → `lg:`
7. Toujours : loading skeleton, error state, empty state
8. ❌ Jamais de composant lié au paiement en ligne
