# Ofonanci CI — Frontend

Plateforme e-commerce pour le marché ivoirien. Inspirée de Jumia CI, avec paiement **cash à la livraison uniquement**.

---

## Stack

| Couche | Technologie |
|--------|-------------|
| Framework | Next.js 14 App Router + TypeScript strict |
| Style | Tailwind CSS |
| État client | Zustand + persist |
| Cache API | @tanstack/react-query |
| Validation | Zod |
| Icônes | lucide-react |
| Temps réel | Socket.io-client |
| Polices | Nunito (`font-display`) · Outfit (`font-sans`) |

---

## Prérequis

- Node.js 20+
- npm ou yarn
- Backend `ofonanci-api` en cours d'exécution (voir dépôt séparé)

---

## Installation

```bash
npm install
cp .env.example .env.local
# Remplir les variables dans .env.local
npm run dev
```

L'app tourne sur [http://localhost:3000](http://localhost:3000).

---

## Scripts

| Commande | Description |
|----------|-------------|
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production |
| `npm run start` | Serveur de production |
| `npm run lint` | Vérification ESLint |

---

## Paiement

**Cash à la livraison — seul mode de paiement.**

Aucune intégration de paiement en ligne. Le livreur encaisse le montant exact à la livraison.

```
Client commande → Adresse → Livraison → Récap cash
→ POST /api/orders { paymentMethod: "CASH" }
→ PENDING_CASH → CONFIRMED → PROCESSING → SHIPPED → DELIVERED
```

> Ne jamais créer de code lié à MTN MoMo, Orange Money, Wave ou toute autre API de paiement.

---

## Structure

```
app/                        # Pages Next.js App Router
  page.tsx                  ✅ Accueil
  panier/                   ✅ Panier
  produit/[slug]/           ✅ Fiche produit
  checkout/                 ✅ Tunnel commande (4 étapes)
  connexion/                ✅ Connexion
  inscription/              ✅ Inscription
  compte/                   ✅ Espace client
  vendeur/                  ✅ Dashboard vendeur
  admin/                    ✅ Back-office admin
  categories/[slug]/        ✅ Page catégorie
  ventes-flash/             ✅ Flash sales
  recherche/                ✅ Résultats recherche

components/
  layout/    # Header, Footer, Topbar, NavCategories
  home/      # HeroBanner, FlashSales, CashBanner, TrustBar
  product/   # ProductCard
  cart/      # CartDrawer
  checkout/  # AddressStep, ShippingStep, CashSummary
  vendor/    # StatsCard, ProductForm, OrderTable
  admin/     # KpiCard, ModerationTable
  chat/      # ChatWidget (IA + humain)
  ui/        # Badge, StarRating, Skeleton, Button, Modal, Toast

store/
  cart.ts       # Panier Zustand
  auth.ts       # Auth Zustand
  wishlist.ts   # Wishlist Zustand

lib/
  mock-data.ts  # Données statiques (migration API progressive)
  api.ts        # Client HTTP vers le backend
  utils.ts      # formatFCFA, formatCountdown, cn()

types/index.ts  # Types partagés
```

---

## Conventions

- `"use client"` obligatoire si hooks ou event handlers
- Imports via `@/` — jamais de chemins relatifs `../`
- Tailwind CSS uniquement — pas de `style={{}}` inline
- `formatFCFA(amount)` pour tous les prix
- Couleurs brand : `#F15A24` orange · `#1A3A5C` navy · `#1B5E20` cash-vert
- Responsive mobile-first → `md:` → `lg:`
- Toujours gérer : loading skeleton, error state, empty state

---

## Variables d'environnement

Voir `.env.example` pour la liste complète. Les variables clés :

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_SOCKET_URL=http://localhost:4000
```

---

## Dépôts liés

- **`ofonanci-api/`** — Backend Express.js + Prisma + PostgreSQL + Redis

---

## Roadmap

| Phase | Focus | Statut |
|-------|-------|--------|
| Phase 1 — Foundation MVP | Layout, catalogue, auth, checkout, suivi | En cours |
| Phase 2 — Marketplace | Vendeurs, promos, avis, SAV | À venir |
| Phase 3 — Scale & Admin | Infra, CI/CD, admin, monitoring | À venir |

**Date de lancement cible : 20 Juillet 2026**
