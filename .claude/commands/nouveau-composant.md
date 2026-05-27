# Créer un nouveau composant React — Ofonanci CI

Crée le composant `$ARGUMENTS` pour le projet Ofonanci CI.

## ⚠️ Paiement = CASH UNIQUEMENT
Ne jamais créer de composant de paiement en ligne (formulaire carte, MTN, Orange, Wave...).

## Composants Phase 1 — À créer maintenant

### Checkout cash (priorité absolue)
- `components/checkout/AddressStep.tsx` — US-030 — Chips adresses + formulaire nouvelle adresse
- `components/checkout/ShippingStep.tsx` — US-031 — Radio Standard/Express avec prix FCFA
- `components/checkout/CashSummary.tsx` — US-032 — Récap + badge '💵 Cash' + montant exact en gras + avertissement monnaie
- `components/checkout/OrderStepper.tsx` — Indicateur étapes 1→2→3

### Home
- `components/home/CashBanner.tsx` — US-011 — Bandeau vert '💵 Paiement à la livraison uniquement'

### UI génériques
- `components/ui/Skeleton.tsx` — Cards et listes en loading
- `components/ui/Button.tsx` — Primaire/secondaire/ghost/destructive
- `components/ui/Toast.tsx` — Notification succès/erreur/info
- `components/ui/Modal.tsx` — Modal générique avec overlay

### Commandes
- `components/order/OrderTimeline.tsx` — US-035 — Timeline statuts colorée
- `components/order/OrderCard.tsx` — Carte commande dans historique

## Composants Phase 2+

### Vendeur
- `components/vendor/StatsCard.tsx` — Carte KPI (CA, commandes, taux)
- `components/vendor/ProductForm.tsx` — Formulaire ajout/édition produit
- `components/vendor/OrderTable.tsx` — Tableau commandes + actions

### Produit
- `components/product/ReviewCard.tsx` — Carte avis
- `components/product/ReviewForm.tsx` — Formulaire dépôt avis
- `components/ui/StarInput.tsx` — Input étoiles 1→5

### Support
- `components/support/FaqAccordion.tsx` — FAQ accordéon
- `components/support/ChatWidget.tsx` — Chat WebSocket flottant

## Instructions

1. Repère le dossier cible dans la liste ci-dessus
2. Crée le fichier en PascalCase avec props TypeScript explicites
3. `"use client"` si hooks/events nécessaires
4. Imports via `@/` uniquement
5. Tailwind CSS uniquement, couleur cash `#1B5E20` / fond `#E8F5E9`
6. Named export (pas default)
7. `aria-label` sur tous les boutons icônes
