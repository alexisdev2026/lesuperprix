# Ofonanci CI — Instructions Claude Code

> Plateforme e-commerce · Côte d'Ivoire · Backlog v5.0 · 13 Épics · 64 User Stories · 359 SP

---

## Projet

E-commerce inspiré de Jumia CI pour le marché ivoirien. Deux dépôts distincts :
- **`ofonanci/`** — Frontend Next.js 14 (ce dépôt)
- **`ofonanci-api/`** — Backend Express.js (à créer, voir EP-12)

---

## Paiement

**💵 Cash à la livraison — seul et unique mode de paiement.**

Aucune intégration de paiement requise. Aucune clé API de paiement. Le livreur encaisse le montant exact au moment de la livraison.

```
Flux commande :
Client commande → Étape 1 Adresse → Étape 2 Livraison → Étape 3 Récap Cash
→ POST /api/orders { paymentMethod: "CASH" }
→ Statut PENDING_CASH → CONFIRMED → PROCESSING → SHIPPED → DELIVERED
→ SMS Africa's Talking + email Sendgrid à chaque étape
```

Statuts de commande : `PENDING_CASH` `CONFIRMED` `PROCESSING` `SHIPPED` `DELIVERED` `CANCELLED` `RETURN_REQUESTED` `CASH_REFUNDED`

> Ne jamais créer de composant, route ou logique liée à MTN MoMo, Orange Money, Wave, PayDunya ou toute autre méthode de paiement. Uniquement CASH.

---

## Stack complète

### Frontend (ce dépôt)
| Couche | Technologie |
|--------|-------------|
| Framework | Next.js 14 App Router + TypeScript strict |
| Style | Tailwind CSS (tokens Ofonanci dans `tailwind.config.ts`) |
| État client | Zustand + persist (panier, auth, wishlist) |
| Cache API | React Query @tanstack/react-query |
| Validation | Zod |
| Icônes | lucide-react uniquement |
| Polices | Nunito (`font-display`) + Outfit (`font-sans`) |

### Backend (ofonanci-api/)
| Couche | Technologie |
|--------|-------------|
| Runtime | Node.js 20 + Express.js + TypeScript |
| ORM | Prisma 5 + PostgreSQL 15 |
| Cache | Redis 7 (sessions JWT, flash-sales atomic, blacklist) |
| Recherche | Elasticsearch 8 (produits, autocomplétion) |
| Temps réel | Socket.io (statuts commande, notifs vendeur, chat) |
| Queue | BullMQ + Redis (SMS + email asynchrones) |
| Fichiers | Cloudflare R2 + CDN Cloudflare |
| Validation | Zod partagé FE/BE |

### Communications
| Service | Usage | Variable .env |
|---------|-------|---------------|
| Africa's Talking | SMS (confirmations, statuts, retours) | `AT_API_KEY`, `AT_USERNAME` |
| Sendgrid | Email transactionnel | `SENDGRID_API_KEY`, `SENDGRID_FROM_EMAIL` |

---

## Structure du dépôt frontend

```
app/
  page.tsx                   ✅ Accueil (EP-01, EP-02, EP-03)
  panier/page.tsx            ✅ Panier (EP-04 — US-023)
  produit/[slug]/page.tsx    🔲 Fiche produit (EP-03 — US-018) PRIORITÉ 1
  checkout/
    page.tsx                 🔲 Étape 1 Adresse (EP-06 — US-030) PRIORITÉ 2
    livraison/page.tsx       🔲 Étape 2 Livraison (EP-06 — US-031)
    recapitulatif/page.tsx   🔲 Étape 3 Récap cash (EP-06 — US-032)
    confirmation/page.tsx    🔲 Confirmation + instruction cash (EP-06 — US-033)
  connexion/page.tsx         🔲 Connexion (EP-05 — US-026) PRIORITÉ 3
  inscription/page.tsx       🔲 Inscription (EP-05 — US-025) PRIORITÉ 3
  compte/
    page.tsx                 🔲 Dashboard client (EP-05 — US-028)
    commandes/page.tsx       🔲 Historique commandes (EP-07 — US-036)
    commandes/[id]/page.tsx  🔲 Suivi commande (EP-07 — US-035)
    adresses/page.tsx        🔲 Gestion adresses (EP-05 — US-029)
    favoris/page.tsx         🔲 Wishlist (EP-04 — US-021)
  vendeur/
    inscription/page.tsx     🔲 Onboarding vendeur (EP-08 — US-040)
    page.tsx                 🔲 Dashboard KPIs (EP-08 — US-041)
    catalogue/page.tsx       🔲 Gestion produits (EP-08 — US-042)
    commandes/page.tsx       🔲 Commandes reçues (EP-08 — US-043)
  admin/
    page.tsx                 🔲 Dashboard GMV (EP-13 — US-062)
    produits/page.tsx        🔲 Modération (EP-13 — US-063)
    utilisateurs/page.tsx    🔲 Gestion users (EP-13 — US-064)
  ventes-flash/page.tsx      🔲 Page flash sales (EP-03 — US-013)
  categories/[slug]/page.tsx 🔲 Page catégorie (EP-01 — US-006)
  aide/page.tsx              🔲 FAQ + Support (EP-11 — US-052)

components/
  layout/      ✅ Header, Footer, NavCategories, Topbar, TickerBanner
  home/        ✅ HeroBanner, FlashSales, TrustBar, PaymentBanner
               🔲 CashBanner (EP-02 — US-011) — bandeau '💵 Cash à la livraison'
  product/     ✅ ProductCard
  ui/          ✅ Badge, StarRating
               🔲 Skeleton, Button, Modal, Toast
  cart/        🔲 CartDrawer (EP-04 — US-022)
  checkout/    🔲 AddressStep (US-030)
               🔲 ShippingStep (US-031)
               🔲 CashSummary (US-032) — récap + badge cash + montant exact
  vendor/      🔲 StatsCard, ProductForm, OrderTable (EP-08)
  admin/       🔲 KpiCard, ModerationTable (EP-13)

store/
  cart.ts      ✅ Panier Zustand + persist
  auth.ts      ✅ Auth Zustand + persist
  wishlist.ts  ✅ Wishlist Zustand + persist

lib/
  mock-data.ts ✅ Données statiques (remplacer par API progressivement)
  api.ts       ✅ Client HTTP vers le backend
  utils.ts     ✅ formatFCFA, formatCountdown, cn()

types/index.ts ✅ Product, Category, Cart, User, Order, OrderStatus,
                  PaymentMethod (= "CASH" uniquement), Banner, Review, Vendor
```

---

## Modules backend à créer (ofonanci-api/)

| Module | Route base | Stories | Priorité |
|--------|------------|---------|----------|
| auth | /api/auth | US-025→027 | Critique |
| users | /api/users | US-028→029 | Haute |
| products | /api/products | US-016→019 | Critique |
| categories | /api/categories | US-004 | Haute |
| cart | /api/cart | US-024 | Critique |
| orders | /api/orders | US-034 — **PENDING_CASH uniquement** | Critique |
| shipping | /api/shipping | US-031 | Haute |
| returns | /api/returns | US-038→039 | Haute |
| vendors | /api/vendors | US-040→044 | Haute |
| reviews | /api/reviews | US-049→050 | Haute |
| coupons | /api/coupons | US-045→046 | Haute |
| flash-sales | /api/flash-sales | US-017 | Critique |
| banners | /api/banners | US-012 | Haute |
| notifications | queue interne | US-037 | Haute |
| disputes | /api/disputes | US-054 | Haute |
| admin | /admin | US-062→064 | Haute |

> ❌ Pas de module payments/ — aucune intégration de paiement requise.

---

## Conventions de code

### Frontend
- `"use client"` obligatoire si hooks React ou event handlers
- Imports via `@/` — jamais de chemins relatifs `../`
- Tailwind CSS uniquement — pas de `style={{}}` inline
- `formatFCFA(amount)` pour TOUS les prix — jamais manuellement
- Couleurs brand : `#F15A24` (orange), `#1A3A5C` (navy), `#1A4A1A` (forest), `#1B5E20` (cash vert)
- `font-display` (Nunito) pour titres/prix/logo, `font-sans` (Outfit) pour corps
- `aria-label` sur tous les boutons icônes
- Responsive mobile-first → `md:` → `lg:`
- Toujours gérer : loading skeleton, error state, empty state

### Backend
- Architecture modulaire : un dossier par domaine
- Chaque module : `router.ts` + `service.ts` + `schema.ts` (Zod)
- Réponses paginées : `{ data: T[], meta: { total, page, pages, limit } }`
- Erreurs : `{ error: string, code: string, statusCode: number }`
- Jamais de secrets dans le code → `.env` uniquement
- Logs JSON structurés avec `correlationId`
- Rate limiting 100 req/min/IP (5 pour /api/auth/*)

---

## Roadmap (backlog v5.0)

| Phase | Sprints | SP | Focus |
|-------|---------|-----|-------|
| **Phase 1 — Foundation MVP** | 1-4 (8 sem.) | ~140 | Layout, catalogue, auth, checkout cash, suivi |
| Phase 2 — Marketplace | 5-8 (8 sem.) | ~130 | Vendeurs, promos, avis, SAV |
| Phase 3 — Scale & Admin | 9-12 (8 sem.) | ~89 | Infra, CI/CD, admin, monitoring |

**Statut actuel : Phase 1 — Sprint 1**
Pages terminées ✅ : Accueil, Panier
Priorité absolue 🔲 : `/produit/[slug]` → `/checkout` → `/connexion` → `/inscription`

---

## Règles absolues

- ❌ Ne JAMAIS créer de code lié à MTN MoMo, Orange Money, Wave, PayDunya ou toute autre API de paiement
- ❌ Ne JAMAIS modifier `.env.local`
- ❌ Ne JAMAIS committer de clés API ou tokens
- ❌ `git push` bloqué — passer par une Pull Request
- ⚠️ Discuter avant tout changement de `types/index.ts`
- ⚠️ Ne pas modifier les noms de couleurs dans `tailwind.config.ts`
