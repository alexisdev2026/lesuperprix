# Checkout — Intégration backend réelle (EP-06)

**Date :** 2026-06-14
**Statut :** Approuvé pour implémentation

## Contexte

`lib/api.ts` a récemment été réécrit pour correspondre au contrat réel du backend
`ofonanci-api`. `ordersApi.create` attend désormais
`{ addressId: string; shippingMode: "STANDARD"|"EXPRESS"|"RELAY"; couponCode?: string; notes?: string }`,
ce qui casse `app/checkout/recapitulatif/page.tsx` (erreur TS) qui envoie encore
`{ items, address, shipping, paymentMethod, subtotal, shippingPrice, discount, total }`.

Le backend `POST /orders` :
- exige un utilisateur authentifié (JWT, `verifyJWT`)
- lit le panier **côté serveur** (`prisma.cart` lié à `userId`) — ignore tout ce que le client envoie comme items/prix
- exige un `addressId` référant une `Address` existante appartenant à l'utilisateur
- calcule subtotal/shipping/discount/total côté serveur
- `shippingMode` ∈ `STANDARD | EXPRESS | RELAY`, tarifs `{ STANDARD: 1500, EXPRESS: 3500, RELAY: 1000 }`,
  livraison gratuite uniquement si `subtotal >= 5000 && shippingMode === "STANDARD"`

Le flux checkout actuel (3 étapes, sessionStorage) est pensé pour un "guest checkout" mock
et ne correspond plus à ce contrat. Cette spec couvre sa mise à niveau complète.

## Flux global

```
/panier → "Commander"
  → /checkout (étape 1 — Adresse)
       guard: if (!isAuthenticated()) router.push(`/connexion?redirect=/checkout`)
  → /checkout/livraison (étape 2 — Livraison)
  → /checkout/recapitulatif (étape 3 — Récapitulatif)
       on confirm:
         1. sync cart   → cartApi.clear(token) puis cartApi.add(token, productId, qty) pour chaque item
         2. create order → ordersApi.create(token, { addressId, shippingMode, couponCode? })
         3. succès → sessionStorage("checkout-order"), clearCart(), router.push("/checkout/confirmation")
         4. échec  → apiError affiché, on reste sur la page (panier local non vidé)
  → /checkout/confirmation
       lit sessionStorage("checkout-order") → affiche id/total/status réels
```

## 1. `/connexion` — support du paramètre `redirect`

- Lire `?redirect=` via `useSearchParams`.
- Après login réussi : `router.replace(redirect ?? redirectByRole(user.role))`.
- Le lien "Créer un compte" propage `?redirect=` vers `/inscription?redirect=...`.
- `/inscription` lit le même paramètre et l'applique après inscription réussie (même logique de redirection).

## 2. Étape 1 — `/checkout` (Adresse)

- **Guard auth** : `useEffect` identique au pattern de `compte/layout.tsx`
  (`if (!isAuthenticated()) router.push("/connexion?redirect=/checkout")`, `return null` pendant la redirection).
- **Schema** : retirer `firstName`/`lastName` de `addressSchema` et du formulaire
  (le destinataire = utilisateur connecté).
- **Adresses sauvegardées** : au montage, `usersApi.getAddresses(token)`.
  - S'il y en a, les afficher en cartes sélectionnables (radio), présélection sur `isDefault`.
  - Bouton "+ Nouvelle adresse" révèle le formulaire (label, commune, quartier, téléphone,
    instructions, checkbox "définir par défaut") — mêmes champs que `/compte/adresses`.
  - Si `getAddresses` échoue (erreur réseau), afficher une erreur inline ; le formulaire
    "nouvelle adresse" reste utilisable.
- **handleContinue** :
  - Si adresse existante sélectionnée → utiliser son `id` directement.
  - Si nouveau formulaire rempli → `usersApi.createAddress(token, form)` doit réussir
    pour obtenir `id` (pas de "continuer en mode dégradé" — on a besoin d'un `addressId` réel).
  - Sauver dans `sessionStorage("checkout-address")` :
    `{ addressId, label, commune, quartier, phone, instructions }`.
  - `router.push("/checkout/livraison")`.

## 3. Étape 2 — `/checkout/livraison`

- Aligner `SHIPPING_OPTIONS` sur les constantes backend :
  | id (UI actuel) | shippingMode | prix |
  |---|---|---|
  | standard | `STANDARD` | 1500 |
  | express | `EXPRESS` | 3500 |
  | pickup ("Point Relais") | `RELAY` | 1000 *(était 500)* |
- Corriger la règle de gratuité : `isFreeShipping` (subtotal ≥ 5000) ne s'applique
  qu'au mode `STANDARD`. EXPRESS et RELAY gardent leur prix quel que soit le sous-total.
  Mettre à jour le texte du bandeau "livraison gratuite" pour préciser qu'il s'agit
  de la livraison standard.
- **handleContinue** sauve dans `sessionStorage("checkout-shipping")` :
  `{ shippingMode: "STANDARD"|"EXPRESS"|"RELAY", label, delay, price }`
  (`price` = prix effectif pour affichage récap ; le serveur reste la source de vérité).

## 4. Étape 3 — `/checkout/recapitulatif`

- Lire `checkout-address` et `checkout-shipping` depuis sessionStorage. Si l'un des deux
  est absent → `router.push("/checkout")` (flux incomplet).
- `handleConfirm` :
  1. `loading = true`, `apiError = ""`.
  2. **Sync panier** : `await cartApi.clear(token)` puis, pour chaque `item` du panier local,
     `await cartApi.add(token, item.product.id, item.quantity)`.
     - Échec → `apiError = "Impossible de synchroniser votre panier."`, `loading = false`, return.
  3. **Création commande** :
     `const order = await ordersApi.create(token, { addressId, shippingMode, couponCode: couponCode || undefined })`.
     - Échec → `apiError = <message renvoyé par l'API>` (déjà en français côté backend,
       ex. "Stock insuffisant : ...", "Panier vide"), `loading = false`, return
       (panier serveur reste synchronisé, l'utilisateur peut corriger et retenter).
  4. Succès :
     `sessionStorage.setItem("checkout-order", JSON.stringify({ id: order.id, total: order.total, status: order.status }))`,
     `clearCart()`, `router.push("/checkout/confirmation")`.
- Supprimer l'ancien payload `{ items, address, shipping, paymentMethod, subtotal, shippingPrice, discount, total }`
  et le `try/catch` "Backend not available — continue gracefully".
- Les cartes "Récapitulatif" / "Cash" continuent d'afficher le total calculé côté client
  (cohérent avec le serveur grâce à l'alignement des tarifs de l'étape 2).
- `apiError` affiché dans le bloc rouge déjà présent au-dessus du bouton "Confirmer ma commande".

## 5. `/checkout/confirmation`

- Supprimer le générateur factice `#OFO-${Date.now().toString().slice(-6)}` et
  `sessionStorage.getItem("checkout-total")`.
- Au montage, lire `sessionStorage("checkout-order")`.
  - Absent (navigation directe / refresh après nettoyage) → `router.push("/")`.
- Afficher :
  - Numéro de commande : `#OFO-${id.slice(0, 8).toUpperCase()}`
  - Total : `formatFCFA(total)`

## Hors périmètre

- Pas de synchronisation panier sur chaque mutation (ajout/suppression/quantité) —
  uniquement au début de l'étape 3, choix validé pour limiter l'impact aux pages checkout.
- Pas de modification du schéma Prisma `Address` (pas de prénom/nom — utilise le compte connecté).
- Pas de retry automatique sur échec de `ordersApi.create` — l'utilisateur retente manuellement.
