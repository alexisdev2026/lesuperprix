# Créer une nouvelle page Next.js — Ofonanci CI

Crée la page Next.js App Router correspondant à `$ARGUMENTS`.

## ⚠️ Paiement = CASH UNIQUEMENT
Ne jamais créer de page ou composant de paiement en ligne.

## Pages Phase 1 — À créer maintenant (ordre strict)

| Priorité | Page | Story | Notes |
|----------|------|-------|-------|
| 1 🔥 | `produit/[slug]` | US-018 | Galerie, specs, stock, AddToCart, similaires |
| 2a 🔥 | `checkout` | US-030 | Étape 1 — Sélection adresse |
| 2b 🔥 | `checkout/livraison` | US-031 | Étape 2 — Standard / Express |
| 2c 🔥 | `checkout/recapitulatif` | US-032 | Étape 3 — Récap + badge cash |
| 2d 🔥 | `checkout/confirmation` | US-033 | 'Préparez XXXX FCFA exactement' |
| 3 | `inscription` | US-025 | Email + téléphone + mot de passe |
| 4 | `connexion` | US-026 | Email + mot de passe |
| 5 | `compte/commandes` | US-036 | Liste commandes avec statuts |
| 6 | `compte/commandes/[id]` | US-035 | Timeline suivi commande |

## Pages Phase 2+

| Page | Story |
|------|-------|
| `compte/profil` | US-028 |
| `compte/adresses` | US-029 |
| `compte/favoris` | US-021 |
| `vendeur/inscription` | US-040 |
| `vendeur` | US-041 |
| `vendeur/catalogue` | US-042 |
| `vendeur/commandes` | US-043 |
| `aide` | US-052 |
| `admin` | US-062 |
| `admin/produits` | US-063 |
| `admin/utilisateurs` | US-064 |

## Instructions

1. Repère la page dans le tableau ci-dessus
2. Crée `app/$ARGUMENTS/page.tsx`
3. Commence avec `mock-data.ts`, branche React Query ensuite
4. `"use client"` seulement si hooks/events
5. Gère : loading skeleton, error state, empty state
6. Responsive mobile-first → `md:` → `lg:`
7. Pour le checkout : respecte l'architecture en 3 étapes (Adresse → Livraison → Récap Cash). Pas d'étape paiement.
8. Marque la page ✅ dans `CLAUDE.md` une fois terminée
