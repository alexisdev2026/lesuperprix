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

## Architecture du dépôt backend (ofonanci-api/)

```
src/
  modules/
    auth/          → router.ts | service.ts | schema.ts   (US-025→027)
    users/         → router.ts | service.ts | schema.ts   (US-028→029)
    products/      → router.ts | service.ts | schema.ts   (US-016→019)
    categories/    → router.ts | service.ts               (US-004)
    cart/          → router.ts | service.ts | schema.ts   (US-024)
    orders/        → router.ts | service.ts | schema.ts   (US-034) ← CASH uniquement
    shipping/      → router.ts | service.ts               (US-031)
    returns/       → router.ts | service.ts               (US-038→039)
    vendors/       → router.ts | service.ts | schema.ts   (US-040→044)
    reviews/       → router.ts | service.ts               (US-049→050)
    coupons/       → router.ts | service.ts               (US-045→046)
    flash-sales/   → router.ts | service.ts               (US-017)
    banners/       → router.ts | service.ts               (US-012)
    notifications/ → service.ts | queue.ts | templates/   (US-037)
    disputes/      → router.ts | service.ts               (US-054)
    admin/         → router.ts | service.ts               (US-062→064)
  middleware/
    auth.ts        → verifyJWT, requireRole(role[])
    rateLimit.ts   → 100 req/min/IP (5 pour /api/auth/*)
    validate.ts    → middleware Zod validation
    logger.ts      → JSON structuré + correlationId uuid
    errorHandler.ts→ réponses erreur standardisées
  config/
    database.ts    → PrismaClient singleton
    redis.ts       → Redis client singleton
    elasticsearch.ts→ ES client singleton
    socket.ts      → Socket.io setup + auth JWT
  utils/
    jwt.ts         → sign, verify, refresh
    fcfa.ts        → formatFCFA partagé
  jobs/            → BullMQ workers (SMS + email)
prisma/
  schema.prisma    → schéma complet
  migrations/      → versionnées Prisma
  seed.ts          → données démo
```

---

## Schéma Prisma — Tables principales (US-056)

```prisma
model User {
  id           String    @id @default(uuid())
  email        String?   @unique
  phone        String?   @unique
  name         String
  role         Role      @default(USER)
  passwordHash String
  avatar       String?
  addresses    Address[]
  orders       Order[]
  cart         Cart?
  wishlist     Wishlist[]
  reviews      Review[]
  createdAt    DateTime  @default(now())
}

model Address {
  id           String   @id @default(uuid())
  userId       String
  user         User     @relation(fields:[userId],references:[id])
  label        String
  quartier     String
  commune      String
  city         String   @default("Abidjan")
  phone        String
  instructions String?
  isDefault    Boolean  @default(false)
}

model Order {
  id            String      @id @default(uuid())
  userId        String
  user          User        @relation(fields:[userId],references:[id])
  addressId     String
  address       Address     @relation(fields:[addressId],references:[id])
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
  createdAt     DateTime    @default(now())
  updatedAt     DateTime    @updatedAt
}

model OrderItem {
  id        String  @id @default(uuid())
  orderId   String
  order     Order   @relation(fields:[orderId],references:[id])
  productId String
  product   Product @relation(fields:[productId],references:[id])
  quantity  Int
  unitPrice Int
}

enum OrderStatus {
  PENDING_CASH
  CONFIRMED
  PROCESSING
  SHIPPED
  DELIVERED
  CANCELLED
  RETURN_REQUESTED
  CASH_REFUNDED
}

enum Role { USER VENDOR ADMIN }

model Product {
  id              String       @id @default(uuid())
  vendorId        String?
  categoryId      String
  name            String
  slug            String       @unique
  price           Int
  originalPrice   Int?
  stock           Int
  badge           BadgeType?
  isFlashSale     Boolean      @default(false)
  flashSaleEndsAt DateTime?
  avgRating       Float        @default(0)
  reviewCount     Int          @default(0)
  soldCount       Int          @default(0)
  isAuthenticated Boolean      @default(false)
  status          ProductStatus @default(PENDING)
  images          String[]
  description     String
  specs           Json?
  createdAt       DateTime     @default(now())
}

enum BadgeType    { SALE NEW TOP }
enum ProductStatus{ PENDING APPROVED REJECTED SUSPENDED }
```

---

## Module orders — flux CASH (US-034)

```typescript
// POST /api/orders
// body: { addressId, shippingMode, couponCode? }
// paymentMethod est toujours "CASH" — ne pas l'exposer au client

export async function createOrder(userId: string, data: CreateOrderInput) {
  return await prisma.$transaction(async (tx) => {
    // 1. Récupérer le panier
    const cart = await tx.cart.findUnique({
      where: { userId },
      include: { items: { include: { product: true } } }
    });
    if (!cart || cart.items.length === 0) throw new Error("Panier vide");

    // 2. Vérifier le stock de chaque article
    for (const item of cart.items) {
      if (item.product.stock < item.quantity) {
        throw new Error(`Stock insuffisant pour ${item.product.name}`);
      }
    }

    // 3. Calculer les totaux
    const subtotal = cart.items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
    const shipping  = data.shippingMode === "EXPRESS" ? 2000 : (subtotal >= 5000 ? 0 : 1500);
    const discount  = data.couponCode ? await applyCoupon(data.couponCode, subtotal, userId) : 0;
    const total     = subtotal + shipping - discount;

    // 4. Créer la commande
    const order = await tx.order.create({
      data: {
        userId,
        addressId:     data.addressId,
        paymentMethod: "CASH",
        status:        "PENDING_CASH",
        shippingMode:  data.shippingMode,
        subtotal, shipping, discount, total,
        couponCode:    data.couponCode,
        items: {
          create: cart.items.map(i => ({
            productId: i.productId,
            quantity:  i.quantity,
            unitPrice: i.product.price,
          }))
        }
      }
    });

    // 5. Décrémenter le stock
    for (const item of cart.items) {
      await tx.product.update({
        where: { id: item.productId },
        data:  { stock: { decrement: item.quantity }, soldCount: { increment: item.quantity } }
      });
    }

    // 6. Vider le panier
    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

    return order;
  });
  // 7. Notifications (hors transaction)
  // await notifQueue.add("order-created", { orderId: order.id, userId });
}
```

---

## Notifications (US-037)

```typescript
// Africa's Talking — SMS
await sms.send({
  to: `+225${user.phone}`,
  message: `Ofonanci CI — Commande #${order.id} confirmée. Total : ${formatFCFA(order.total)}. Préparez ce montant exact à la livraison. Merci !`
});

// Sendgrid — Email
await mail.send({
  to: user.email,
  templateId: "d-confirmation-commande",
  dynamicTemplateData: { orderNumber: order.id, total: formatFCFA(order.total), items: order.items }
});

// Toujours passer par la queue BullMQ (non bloquant)
await notifQueue.add("order-created", { orderId, userId });
```

---

## Backlog backend par priorité

### Critique — Phase 1
| Story | Module | Endpoint |
|-------|--------|----------|
| US-027 | auth | middleware JWT + blacklist Redis |
| US-025 | auth | POST /api/auth/register |
| US-026 | auth | POST /api/auth/login |
| US-016 | products | GET /api/products (Elasticsearch) |
| US-019 | products | GET /api/search?q= |
| US-017 | flash-sales | GET /api/flash-sales (Redis DECR) |
| US-024 | cart | CRUD /api/cart |
| US-034 | orders | POST /api/orders — **CASH uniquement** |
| US-060 | infra | Rate limit + Zod + helmet + CORS |
| US-056 | prisma | schema.prisma + migrations |

### Haute — Phase 1 & 2
| Story | Module | Endpoint |
|-------|--------|----------|
| US-028 | users | PATCH /api/users/me |
| US-029 | users | CRUD /api/users/addresses |
| US-031 | shipping | GET /api/shipping/estimate?zone= |
| US-035 | orders | GET /api/orders/:id/tracking |
| US-037 | notifs | SMS + email via BullMQ |
| US-040 | vendors | POST /api/vendors/register |
| US-045 | coupons | POST /api/coupons/validate |

---

## Conventions API

```typescript
// Réponse paginée
{ data: T[], meta: { total, page, pages, limit } }

// Réponse erreur
{ error: string, code: string, statusCode: number }

// Auth middleware
router.post("/orders", verifyJWT, validate(createOrderSchema), handler);

// Rate limit auth
authRouter.post("/login", authLimiter, handler); // 5 req/15min
```
