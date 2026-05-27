# Connecter un composant à l'API backend — Ofonanci CI

Branche `$ARGUMENTS` sur l'API réelle via React Query.

## ⚠️ Paiement = CASH UNIQUEMENT
`paymentMethod` est toujours `"CASH"`. Ne jamais appeler d'API de paiement externe.

## Référence — Queries (lecture)

| Composant / Page | Hook React Query | Endpoint | Story |
|-----------------|-----------------|----------|-------|
| FlashSales | `useFlashSales()` | GET /api/flash-sales | US-017 |
| Grille produits | `useProducts(filters)` | GET /api/products?page&cat&brand&sort | US-016 |
| Fiche produit | `useProduct(slug)` | GET /api/products/:slug | US-018 |
| Recherche | `useSearch(q)` | GET /api/search?q= | US-019 |
| NavCategories | `useCategories()` | GET /api/categories | US-004 |
| Bannières | `useBanners(pos)` | GET /api/banners?position= | US-012 |
| Panier | `useCart()` | GET /api/cart | US-024 |
| Wishlist | `useWishlist()` | GET /api/wishlist | US-020 |
| Suivi commande | `useOrderTracking(id)` | GET /api/orders/:id/tracking | US-035 |
| Historique | `useOrders()` | GET /api/orders | US-036 |
| Frais livraison | `useShipping(zone)` | GET /api/shipping/estimate?zone= | US-031 |
| Dashboard vendeur | `useVendorStats(period)` | GET /api/vendor/stats?period= | US-041 |
| Catalogue vendeur | `useVendorProducts()` | GET /api/vendor/products | US-042 |
| Dashboard admin | `useAdminStats(period)` | GET /admin/stats?period= | US-062 |

## Référence — Mutations (écriture)

| Action | Endpoint | Story | Notes |
|--------|----------|-------|-------|
| Créer commande CASH | POST /api/orders | US-034 | `{ paymentMethod: "CASH", addressId, shippingMode }` |
| Ajouter au panier | POST /api/cart/add | US-024 | `{ productId, qty }` |
| Toggle wishlist | POST/DELETE /api/wishlist/:id | US-020 | |
| Valider code promo | POST /api/coupons/validate | US-045 | `{ code, cartTotal }` |
| Initier retour | POST /api/returns | US-038 | `{ orderId, items[], reason }` |
| Poster un avis | POST /api/reviews | US-049 | Achat vérifié uniquement |

## Pattern standard

```tsx
"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

// Query
const { data, isLoading, error } = useQuery({
  queryKey: ["products", params],
  queryFn: () => productsApi.list(params),
  staleTime: 60_000,
  placeholderData: (prev) => prev,
});

// Mutation commande CASH
const qc = useQueryClient();
const { mutate, isPending } = useMutation({
  mutationFn: (data) => ordersApi.create(token, { ...data, paymentMethod: "CASH" }),
  onSuccess: (order) => {
    qc.invalidateQueries({ queryKey: ["cart"] });
    router.push(`/checkout/confirmation?id=${order.id}`);
  },
});
```

## Instructions

1. Repère l'endpoint dans les tableaux ci-dessus
2. Ajoute la fonction dans `lib/api.ts` si absente
3. Remplace l'import `mock-data.ts` par le hook React Query
4. Skeleton pendant `isLoading`
5. Message d'erreur pendant `error`
6. Empty state si `data.length === 0`
7. Token via `useAuthStore((s) => s.token)` pour les routes privées
