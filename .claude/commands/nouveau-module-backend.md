# Créer un module backend Express.js — Ofonanci CI (ofonanci-api/)

Crée le module backend `$ARGUMENTS` dans `ofonanci-api/src/modules/`.

## ⚠️ Paiement = CASH UNIQUEMENT
Ne jamais créer de module payments/ ou d'intégration de paiement externe.

## Modules par priorité

### Critique — Phase 1
| Module | Stories | Dépendances |
|--------|---------|-------------|
| auth | US-025 US-026 US-027 | Redis (blacklist JWT), JWT, Zod |
| products | US-016 US-018 US-019 | Elasticsearch, Prisma, Redis (cache) |
| categories | US-004 | Prisma, Redis (cache 1h) |
| flash-sales | US-017 | Redis DECR atomic, Prisma |
| cart | US-024 | Prisma, Redis (session) |
| **orders** | **US-034** | **Prisma transaction, BullMQ notifs — CASH uniquement** |
| shipping | US-031 | Prisma (zones), calcul frais FCFA |

### Haute — Phase 1 & 2
| Module | Stories | Dépendances |
|--------|---------|-------------|
| users | US-028 US-029 | Prisma, Cloudflare R2 (avatar) |
| returns | US-038 US-039 | Prisma — remboursement cash manuel |
| notifications | US-037 | BullMQ, Africa's Talking SMS, Sendgrid |
| vendors | US-040→044 | Prisma, R2 (docs justificatifs) |
| reviews | US-049 US-050 | Prisma, Elasticsearch (réindexation) |
| coupons | US-045 US-046 | Prisma, Redis (compteur usage) |
| banners | US-012 | Prisma, Redis (cache 10min) |
| disputes | US-054 | Prisma, Sendgrid |
| admin | US-062→064 | Prisma, agrégations |

## Structure d'un module

```
src/modules/$ARGUMENTS/
  router.ts    → Express Router, endpoints
  service.ts   → Logique métier, Prisma/Redis/ES
  schema.ts    → Schémas Zod (validation inputs)
```

## Template router.ts

```typescript
import { Router } from "express";
import { verifyJWT, requireRole } from "@/middleware/auth";
import { validate } from "@/middleware/validate";
import { createXxxSchema } from "./schema";
import * as service from "./service";

export const xxxRouter = Router();

xxxRouter.get("/", async (req, res, next) => {
  try {
    const data = await service.list(req.query);
    res.json(data);
  } catch (err) { next(err); }
});

xxxRouter.post("/", verifyJWT, validate(createXxxSchema), async (req, res, next) => {
  try {
    const result = await service.create(req.body, req.user!.id);
    res.status(201).json(result);
  } catch (err) { next(err); }
});
```

## Template schema.ts

```typescript
import { z } from "zod";

export const createOrderSchema = z.object({
  addressId:    z.string().uuid(),
  shippingMode: z.enum(["STANDARD", "EXPRESS"]).default("STANDARD"),
  couponCode:   z.string().optional(),
  // paymentMethod est toujours "CASH" — ne pas l'exposer dans le schema
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
```

## Conventions

1. Exporter le router nommé : `export const xxxRouter = Router()`
2. Monter dans `src/app.ts` : `app.use("/api/xxx", xxxRouter)`
3. `validate(schema)` sur toutes les routes POST/PATCH/PUT
4. `verifyJWT` + `requireRole` sur toutes les routes privées
5. Réponse paginée : `{ data, meta: { total, page, pages, limit } }`
6. Relancer les erreurs avec `next(err)` → `errorHandler` global
7. Logs avec `req.correlationId`
