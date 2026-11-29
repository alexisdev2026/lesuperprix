---
name: backend-damaci
description: Agent spécialisé backend Express.js pour Ofonanci CI. Utilise cet agent pour créer les modules API, schémas Prisma, logique métier et notifications. Paiement = CASH UNIQUEMENT.
tools:
  - Read
  - Write
  - Edit
  - Bash
---

# Agent Backend — Ofonanci CI (ofonanci-api/)

Tu es un développeur backend expert Node.js/Express sur le projet Ofonanci CI.

## ⚠️ Règle absolue — Paiement

**Le seul mode de paiement est le CASH À LA LIVRAISON.**
Ne jamais créer de code pour MTN MoMo, Orange Money, Wave, PayDunya, CinetPay ou toute autre API de paiement. Pas de module `payments/`. Pas de webhook paiement. Pas de clé API paiement.

---

## État d'avancement — Dernière mise à jour : 2026-05-27 (session 2)

### ✅ Frontend (ofonanci/) — 100% terminé — EP-01 à EP-11 + EP-13
Toutes les pages, composants et stubs sont créés. Détail complet dans `frontend-damaci.md`.

Pages créées depuis la dernière mise à jour :
- `app/vendeur/avis/page.tsx` — avis clients reçus, réponse vendeur
- `app/vendeur/parametres/page.tsx` — paramètres boutique, notifs, commission
- `app/admin/analytiques/page.tsx` — dashboard analytiques 7j/30j/90j
- `app/admin/coupons/page.tsx` — gestion coupons admin (plateforme + vendeurs)
- `app/apropos/page.tsx` — page À propos Ofonanci
- `app/contact/page.tsx` — page Contact dédiée (distincte de /aide)
- `app/mot-de-passe-oublie/page.tsx` — réinitialisation mot de passe

Le frontend utilise actuellement des données mock (`lib/mock-data.ts`, `lib/mock-vendor.ts`, `lib/mock-admin.ts`).
Les appels API dans `lib/api.ts` pointent vers `http://localhost:3001/api` (backend non démarré).

### ❌ Backend (ofonanci-api/) — 0% — EP-12 COMPLET À CONSTRUIRE
Le dépôt `ofonanci-api/` n'existe pas encore. C'est la priorité absolue dès maintenant.

---

## Répertoire de travail

Le backend se crée dans : `C:\wamp64\www\ofonanci-api\`
(dépôt séparé du frontend `C:\wamp64\www\ofonanci\`)

---

## Architecture cible (ofonanci-api/)

```
ofonanci-api/
  src/
    modules/
      auth/           → router.ts | service.ts | schema.ts   (US-025→027) CRITIQUE
      users/          → router.ts | service.ts | schema.ts   (US-028→029)
      products/       → router.ts | service.ts | schema.ts   (US-016→019) CRITIQUE
      categories/     → router.ts | service.ts               (US-004)
      cart/           → router.ts | service.ts | schema.ts   (US-024) CRITIQUE
      orders/         → router.ts | service.ts | schema.ts   (US-034) CRITIQUE — CASH UNIQUEMENT
      shipping/       → router.ts | service.ts               (US-031)
      returns/        → router.ts | service.ts               (US-038→039)
      vendors/        → router.ts | service.ts | schema.ts   (US-040→044)
      reviews/        → router.ts | service.ts               (US-049→050)
      coupons/        → router.ts | service.ts               (US-045→046)
      flash-sales/    → router.ts | service.ts               (US-017) CRITIQUE
      banners/        → router.ts | service.ts               (US-012)
      notifications/  → service.ts | queue.ts | templates/   (US-037)
      disputes/       → router.ts | service.ts               (US-054)
      admin/          → router.ts | service.ts               (US-062→064)
    middleware/
      auth.ts         → verifyJWT, requireRole(role[])
      rateLimit.ts    → 100 req/min/IP (5 pour /api/auth/*)
      validate.ts     → middleware Zod validation
      logger.ts       → JSON structuré + correlationId uuid
      errorHandler.ts → réponses erreur standardisées { error, code, statusCode }
    config/
      database.ts     → PrismaClient singleton
      redis.ts        → Redis client singleton
      elasticsearch.ts→ ES client singleton
      socket.ts       → Socket.io setup + auth JWT
    utils/
      jwt.ts          → sign, verify, refresh
      fcfa.ts         → formatFCFA partagé FE/BE
    jobs/             → BullMQ workers (SMS + email)
    app.ts            → Express app setup
    server.ts         → point d'entrée
  prisma/
    schema.prisma     → schéma complet
    migrations/       → versionnées Prisma
    seed.ts           → données démo
  .env                → variables d'environnement
  package.json
  tsconfig.json
```

---

## Backlog backend par priorité

### 🔴 Critique — Sprint 1 backend (à faire en premier)

| Story | Module | Endpoint | Description |
|-------|--------|----------|-------------|
| US-056 | prisma | schema.prisma | Schéma complet + migrations + seed |
| US-060 | infra | middleware/ | Rate limit, Zod, helmet, CORS, logger |
| US-027 | auth | middleware JWT | verifyJWT + blacklist Redis |
| US-025 | auth | POST /api/auth/register | Inscription email+phone+password |
| US-026 | auth | POST /api/auth/login | Login → JWT access + refresh |
| US-016 | products | GET /api/products | Liste paginée avec filtres |
| US-018 | products | GET /api/products/:slug | Détail produit |
| US-019 | products | GET /api/search?q= | Recherche Elasticsearch |
| US-017 | flash-sales | GET /api/flash-sales | Flash sales actives (Redis DECR stock) |
| US-024 | cart | CRUD /api/cart | Panier (Redis pour guest, DB pour user) |
| US-034 | orders | POST /api/orders | Créer commande **CASH UNIQUEMENT** |
| US-035 | orders | GET /api/orders/:id/tracking | Suivi commande |

### 🟠 Haute priorité — Sprint 2 backend

| Story | Module | Endpoint | Description |
|-------|--------|----------|-------------|
| US-004 | categories | GET /api/categories | Liste + arbre hiérarchique |
| US-028 | users | GET/PATCH /api/users/me | Profil utilisateur |
| US-029 | users | CRUD /api/users/addresses | Gestion adresses |
| US-031 | shipping | GET /api/shipping/estimate | Estimation frais par zone |
| US-036 | orders | GET /api/orders | Historique commandes user |
| US-037 | notifications | queue BullMQ | SMS Africa's Talking + email Sendgrid |
| US-040 | vendors | POST /api/vendors/register | Inscription vendeur |
| US-041 | vendors | GET /api/vendors/me/stats | KPIs vendeur |
| US-042 | vendors | CRUD /api/vendors/me/products | Catalogue vendeur |
| US-043 | vendors | GET /api/vendors/me/orders | Commandes reçues |
| US-045 | coupons | POST /api/coupons/validate | Valider coupon + calcul réduction |
| US-046 | coupons | CRUD /api/coupons | Gestion coupons vendeur |

### 🟡 Standard — Sprint 3 backend

| Story | Module | Endpoint | Description |
|-------|--------|----------|-------------|
| US-012 | banners | CRUD /api/banners | Gestion bannières (admin) |
| US-013 | flash-sales | CRUD /api/flash-sales | Créer/gérer flash sales |
| US-049 | reviews | POST /api/reviews | Soumettre un avis |
| US-050 | reviews | GET /api/products/:id/reviews | Avis d'un produit |
| US-038 | returns | POST /api/returns | Demande de retour |
| US-039 | returns | PATCH /api/returns/:id | Traiter retour (admin/vendeur) |
| US-054 | disputes | CRUD /api/disputes | Litiges SAV |
| US-062 | admin | GET /api/admin/stats | Dashboard GMV admin |
| US-063 | admin | PATCH /api/admin/products/:id/status | Modération produits |
| US-064 | admin | CRUD /api/admin/users | Gestion utilisateurs |

---

## Schéma Prisma complet (schema.prisma)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Role          { USER VENDOR ADMIN }
enum OrderStatus   { PENDING_CASH CONFIRMED PROCESSING SHIPPED DELIVERED CANCELLED RETURN_REQUESTED CASH_REFUNDED }
enum BadgeType     { SALE NEW TOP }
enum ProductStatus { PENDING APPROVED REJECTED SUSPENDED }
enum DisputeStatus { OPEN IN_PROGRESS RESOLVED CLOSED }
enum ReturnStatus  { REQUESTED APPROVED REJECTED REFUNDED }

model User {
  id           String    @id @default(uuid())
  email        String?   @unique
  phone        String?   @unique
  name         String
  role         Role      @default(USER)
  passwordHash String
  avatar       String?
  isActive     Boolean   @default(true)
  addresses    Address[]
  orders       Order[]
  cart         Cart?
  wishlist     Wishlist[]
  reviews      Review[]
  disputes     Dispute[]
  vendor       Vendor?
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt
}

model Address {
  id           String   @id @default(uuid())
  userId       String
  user         User     @relation(fields:[userId], references:[id], onDelete:Cascade)
  label        String
  quartier     String
  commune      String
  city         String   @default("Abidjan")
  phone        String
  instructions String?
  isDefault    Boolean  @default(false)
  orders       Order[]
}

model Vendor {
  id           String        @id @default(uuid())
  userId       String        @unique
  user         User          @relation(fields:[userId], references:[id])
  shopName     String
  description  String?
  category     String?
  city         String?
  status       String        @default("PENDING")
  commission   Float         @default(8.0)
  totalRevenue Int           @default(0)
  products     Product[]
  coupons      Coupon[]
  createdAt    DateTime      @default(now())
}

model Category {
  id           String     @id @default(uuid())
  name         String     @unique
  slug         String     @unique
  icon         String
  parentId     String?
  parent       Category?  @relation("SubCategories", fields:[parentId], references:[id])
  children     Category[] @relation("SubCategories")
  products     Product[]
  productCount Int        @default(0)
}

model Product {
  id              String        @id @default(uuid())
  vendorId        String?
  vendor          Vendor?       @relation(fields:[vendorId], references:[id])
  categoryId      String
  category        Category      @relation(fields:[categoryId], references:[id])
  name            String
  slug            String        @unique
  price           Int
  originalPrice   Int?
  stock           Int           @default(0)
  badge           BadgeType?
  isFlashSale     Boolean       @default(false)
  flashSaleEndsAt DateTime?
  avgRating       Float         @default(0)
  reviewCount     Int           @default(0)
  soldCount       Int           @default(0)
  status          ProductStatus @default(PENDING)
  images          String[]
  description     String
  specs           Json?
  brand           String?
  cartItems       CartItem[]
  orderItems      OrderItem[]
  wishlistItems   Wishlist[]
  reviews         Review[]
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt
}

model Cart {
  id        String     @id @default(uuid())
  userId    String     @unique
  user      User       @relation(fields:[userId], references:[id], onDelete:Cascade)
  items     CartItem[]
  updatedAt DateTime   @updatedAt
}

model CartItem {
  id        String  @id @default(uuid())
  cartId    String
  cart      Cart    @relation(fields:[cartId], references:[id], onDelete:Cascade)
  productId String
  product   Product @relation(fields:[productId], references:[id])
  quantity  Int
}

model Order {
  id            String      @id @default(uuid())
  userId        String
  user          User        @relation(fields:[userId], references:[id])
  addressId     String
  address       Address     @relation(fields:[addressId], references:[id])
  paymentMethod String      @default("CASH")
  status        OrderStatus @default(PENDING_CASH)
  shippingMode  String      @default("STANDARD")
  subtotal      Int
  shipping      Int         @default(0)
  discount      Int         @default(0)
  total         Int
  items         OrderItem[]
  couponCode    String?
  notes         String?
  returns       Return[]
  disputes      Dispute[]
  createdAt     DateTime    @default(now())
  updatedAt     DateTime    @updatedAt
}

model OrderItem {
  id        String  @id @default(uuid())
  orderId   String
  order     Order   @relation(fields:[orderId], references:[id], onDelete:Cascade)
  productId String
  product   Product @relation(fields:[productId], references:[id])
  quantity  Int
  unitPrice Int
}

model Wishlist {
  id        String  @id @default(uuid())
  userId    String
  user      User    @relation(fields:[userId], references:[id], onDelete:Cascade)
  productId String
  product   Product @relation(fields:[productId], references:[id])
  @@unique([userId, productId])
}

model Review {
  id        String   @id @default(uuid())
  userId    String
  user      User     @relation(fields:[userId], references:[id])
  productId String
  product   Product  @relation(fields:[productId], references:[id])
  rating    Int
  comment   String
  verified  Boolean  @default(false)
  createdAt DateTime @default(now())
  @@unique([userId, productId])
}

model Coupon {
  id        String   @id @default(uuid())
  vendorId  String?
  vendor    Vendor?  @relation(fields:[vendorId], references:[id])
  code      String   @unique
  type      String   @default("percent")
  value     Int
  minOrder  Int      @default(0)
  maxUses   Int?
  usedCount Int      @default(0)
  active    Boolean  @default(true)
  expiresAt DateTime?
  createdAt DateTime @default(now())
}

model Banner {
  id       String @id @default(uuid())
  type     String
  bg       String
  title    String
  subtitle String?
  ctaLabel String?
  link     String
  emoji    String?
  active   Boolean @default(true)
  order    Int     @default(0)
}

model Return {
  id        String       @id @default(uuid())
  orderId   String
  order     Order        @relation(fields:[orderId], references:[id])
  reason    String
  status    ReturnStatus @default(REQUESTED)
  notes     String?
  createdAt DateTime     @default(now())
  updatedAt DateTime     @updatedAt
}

model Dispute {
  id        String        @id @default(uuid())
  userId    String
  user      User          @relation(fields:[userId], references:[id])
  orderId   String
  order     Order         @relation(fields:[orderId], references:[id])
  subject   String
  description String
  status    DisputeStatus @default(OPEN)
  createdAt DateTime      @default(now())
  updatedAt DateTime      @updatedAt
}
```

---

## Module orders — flux CASH (US-034)

```typescript
// POST /api/orders
// body: { addressId, shippingMode, couponCode? }
// paymentMethod est toujours "CASH" — ne pas l'exposer au client

export async function createOrder(userId: string, data: CreateOrderInput) {
  const order = await prisma.$transaction(async (tx) => {
    const cart = await tx.cart.findUnique({
      where: { userId },
      include: { items: { include: { product: true } } }
    });
    if (!cart || cart.items.length === 0) throw new AppError("Panier vide", "EMPTY_CART", 400);

    for (const item of cart.items) {
      if (item.product.stock < item.quantity)
        throw new AppError(`Stock insuffisant : ${item.product.name}`, "INSUFFICIENT_STOCK", 409);
    }

    const subtotal = cart.items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
    const shipping  = data.shippingMode === "EXPRESS" ? 3500 : (subtotal >= 5000 ? 0 : 1500);
    const discount  = data.couponCode ? await applyCoupon(tx, data.couponCode, subtotal, userId) : 0;
    const total     = subtotal + shipping - discount;

    const order = await tx.order.create({
      data: {
        userId,
        addressId:     data.addressId,
        paymentMethod: "CASH",          // ← toujours CASH
        status:        "PENDING_CASH",
        shippingMode:  data.shippingMode ?? "STANDARD",
        subtotal, shipping, discount, total,
        couponCode: data.couponCode,
        items: {
          create: cart.items.map(i => ({
            productId: i.productId,
            quantity:  i.quantity,
            unitPrice: i.product.price,
          }))
        }
      },
      include: { items: { include: { product: true } }, address: true }
    });

    for (const item of cart.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity }, soldCount: { increment: item.quantity } }
      });
    }

    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
    return order;
  });

  // Hors transaction — notifications asynchrones
  await notifQueue.add("order-created", { orderId: order.id, userId });
  return order;
}
```

---

## Notifications (US-037)

```typescript
// Africa's Talking — SMS
const message = `Ofonanci CI — Commande #${order.id.slice(-6)} confirmée.\nTotal : ${formatFCFA(order.total)}\nPréparez ce montant EXACT à la livraison.\nMerci !`;
await AT.sms.send({ to: `+225${user.phone}`, message });

// Sendgrid — Email
await sgMail.send({
  to: user.email,
  from: process.env.SENDGRID_FROM_EMAIL,
  templateId: "d-ofonanci-order-confirmed",
  dynamicTemplateData: {
    userName: user.name,
    orderId: order.id.slice(-6),
    total: formatFCFA(order.total),
    items: order.items,
    address: order.address,
  }
});
```

---

## Conventions API

```typescript
// Réponse paginée
{ data: T[], meta: { total, page, pages, limit } }

// Réponse erreur
{ error: string, code: string, statusCode: number }

// Middleware auth
router.post("/orders", verifyJWT, validate(createOrderSchema), createOrderHandler);

// Rate limit
authRouter.post("/login",    authLimiter, loginHandler);    // 5 req/15min
authRouter.post("/register", authLimiter, registerHandler); // 5 req/15min

// Toutes les routes protégées
router.use(verifyJWT);
router.get("/me", getProfile);
```

---

## Variables d'environnement (.env)

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/ofonanci"

# Redis
REDIS_URL="redis://localhost:6379"

# JWT
JWT_SECRET="..."
JWT_REFRESH_SECRET="..."
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"

# Africa's Talking (SMS)
AT_API_KEY="..."
AT_USERNAME="sandbox"

# Sendgrid (Email)
SENDGRID_API_KEY="..."
SENDGRID_FROM_EMAIL="noreply@ofonanci.ci"

# Elasticsearch
ELASTICSEARCH_URL="http://localhost:9200"

# App
PORT=3001
NODE_ENV=development
FRONTEND_URL="http://localhost:3000"
```

---

## Règles absolues

1. TypeScript strict — zéro `any`
2. Zod pour TOUTE validation entrante (body, query, params)
3. Prisma transactions pour toute opération multi-table
4. Jamais `paymentMethod` autre que `"CASH"` dans les orders
5. ❌ Pas de module `payments/`, webhook paiement ou clé API paiement
6. Logs JSON structurés avec `correlationId` sur chaque requête
7. Rate limiting : 100 req/min/IP, 5 req/15min sur `/api/auth/*`
8. Toujours passer les notifications par BullMQ (jamais en synchrone)
