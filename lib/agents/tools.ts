import "server-only";
import type Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { query } from "@/lib/agents/db";

// ─── Réglages ────────────────────────────────────────────────────────────────

/** Commande « bloquée » si elle n'a pas bougé depuis ce délai (en heures). */
export const SEUIL_BLOCAGE_HEURES = {
  /** PENDING_CASH / CONFIRMED : la livraison standard Abidjan prend 2-3 jours. */
  enAttente: 48,
  /** SHIPPED : délai max hors Korhogo = 5 jours. */
  expediee: 120,
};

/** Statuts exclus des ventes (annulées ou remboursées). */
const STATUTS_EXCLUS_SQL = `('CANCELLED', 'CASH_REFUNDED')`;

const STATUTS = [
  "PENDING_CASH", "CONFIRMED", "PROCESSING", "SHIPPED",
  "DELIVERED", "CANCELLED", "RETURN_REQUESTED", "CASH_REFUNDED",
] as const;

const LIBELLES_STATUT: Record<string, string> = {
  PENDING_CASH:     "En attente de confirmation (paiement cash à la livraison)",
  CONFIRMED:        "Confirmée",
  PROCESSING:       "En préparation",
  SHIPPED:          "En cours de livraison",
  DELIVERED:        "Livrée",
  CANCELLED:        "Annulée",
  RETURN_REQUESTED: "Retour demandé",
  CASH_REFUNDED:    "Remboursée en cash",
};

// ─── Types ───────────────────────────────────────────────────────────────────

export interface ToolContext {
  agentId: string;
}

export interface AgentTool {
  definition: Anthropic.Messages.Tool;
  execute: (input: unknown, ctx: ToolContext) => Promise<unknown>;
}

/** Erreur dont le message peut être montré au modèle (pas de détail SQL). */
export class ToolInputError extends Error {}

function parse<T extends z.ZodTypeAny>(schema: T, input: unknown): z.infer<T> {
  const res = schema.safeParse(input ?? {});
  if (!res.success) {
    throw new ToolInputError(
      res.error.errors.map((e) => `${e.path.join(".") || "entrée"} : ${e.message}`).join(" ; ")
    );
  }
  return res.data;
}

/** Découpe la recherche en mots et échappe les jokers LIKE. */
function motsRecherche(recherche: string): string[] {
  return recherche
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 8)
    .map((m) => m.replace(/[\\%_]/g, (c) => `\\${c}`));
}

const num = (v: unknown) => (v === null || v === undefined ? 0 : Number(v));

// ─── Requêtes partagées ──────────────────────────────────────────────────────

const RECHERCHE_SQL = (publicOnly: boolean) => `
  SELECT p.id, p.name, p.slug, c.name AS categorie, p.price, p."originalPrice",
         p.stock, p.status, p.brand
  FROM "Product" p
  JOIN "Category" c ON c.id = p."categoryId"
  WHERE COALESCE((
          SELECT bool_and(
            (p.name || ' ' || c.name || ' ' || COALESCE(p.brand, '')) ILIKE '%' || m || '%'
          )
          FROM unnest($1::text[]) AS m
        ), true)
    ${publicOnly ? `AND p.status = 'APPROVED'` : ""}
  ORDER BY p."soldCount" DESC, p.name
  LIMIT $2`;

const FICHE_SQL = (publicOnly: boolean) => `
  SELECT p.id, p.name, p.slug, p.description, c.name AS categorie, p.price,
         p."originalPrice", p.stock, p.status, p.brand, p."avgRating", p."reviewCount",
         p."isFlashSale", p."flashSaleEndsAt",
         (SELECT COALESCE(SUM(oi.quantity), 0)
            FROM "OrderItem" oi
            JOIN "Order" o ON o.id = oi."orderId"
           WHERE oi."productId" = p.id
             AND o."createdAt" >= now() - interval '30 days'
             AND o.status NOT IN ${STATUTS_EXCLUS_SQL}) AS vendus_30j
  FROM "Product" p
  JOIN "Category" c ON c.id = p."categoryId"
  WHERE (p.id = $1 OR p.slug = $1)
    ${publicOnly ? `AND p.status = 'APPROVED'` : ""}
  LIMIT 1`;

type ProduitRow = {
  id: string; name: string; slug: string; categorie: string; price: number;
  originalPrice: number | null; stock: number; status: string; brand: string | null;
};

type FicheRow = ProduitRow & {
  description: string; avgRating: number; reviewCount: number;
  isFlashSale: boolean; flashSaleEndsAt: Date | null; vendus_30j: string | number;
};

// ─── Outils (version admin) ──────────────────────────────────────────────────

const rechercherProduits: AgentTool = {
  definition: {
    name: "rechercher_produits",
    description:
      "Recherche des produits du catalogue par mots-clés (nom, catégorie, marque). " +
      "Renvoie nom, catégorie, prix (FCFA), prix barré, stock et statut. Recherche vide = meilleures ventes.",
    input_schema: {
      type: "object",
      properties: {
        recherche: { type: "string", description: "Mots-clés, ex. « casque bluetooth »" },
        limite: { type: "integer", minimum: 1, maximum: 50, description: "Nombre max de résultats (défaut 20)" },
      },
      required: ["recherche"],
    },
  },
  async execute(input) {
    const { recherche, limite } = parse(
      z.object({ recherche: z.string().max(200), limite: z.number().int().min(1).max(50).default(20) }),
      input
    );
    const rows = await query<ProduitRow>(RECHERCHE_SQL(false), [motsRecherche(recherche), limite]);
    return {
      nombre: rows.length,
      produits: rows.map((p) => ({
        id: p.id, nom: p.name, categorie: p.categorie, marque: p.brand,
        prix_fcfa: p.price, prix_barre_fcfa: p.originalPrice, stock: p.stock, statut: p.status,
        lien: `/produit/${p.slug}`,
      })),
    };
  },
};

const ficheProduit: AgentTool = {
  definition: {
    name: "fiche_produit",
    description:
      "Fiche complète d'un produit (par id ou slug) : description, prix, stock, note, " +
      "et unités vendues sur 30 jours (hors commandes annulées ou remboursées).",
    input_schema: {
      type: "object",
      properties: { id: { type: "string", description: "Identifiant ou slug du produit" } },
      required: ["id"],
    },
  },
  async execute(input) {
    const { id } = parse(z.object({ id: z.string().min(1).max(200) }), input);
    const [p] = await query<FicheRow>(FICHE_SQL(false), [id]);
    if (!p) return { erreur: "Produit introuvable" };
    return {
      id: p.id, nom: p.name, categorie: p.categorie, marque: p.brand,
      description: p.description, prix_fcfa: p.price, prix_barre_fcfa: p.originalPrice,
      stock: p.stock, statut: p.status, note_moyenne: p.avgRating, nombre_avis: p.reviewCount,
      vente_flash: p.isFlashSale ? { fin: p.flashSaleEndsAt } : null,
      unites_vendues_30j: num(p.vendus_30j), lien: `/produit/${p.slug}`,
    };
  },
};

const stockFaible: AgentTool = {
  definition: {
    name: "stock_faible",
    description: "Produits en ligne (approuvés) dont le stock est inférieur ou égal au seuil.",
    input_schema: {
      type: "object",
      properties: { seuil: { type: "integer", minimum: 0, maximum: 1000, description: "Défaut 5" } },
    },
  },
  async execute(input) {
    const { seuil } = parse(z.object({ seuil: z.number().int().min(0).max(1000).default(5) }), input);
    const rows = await query<ProduitRow>(
      `SELECT p.id, p.name, p.slug, c.name AS categorie, p.price, p."originalPrice",
              p.stock, p.status, p.brand
         FROM "Product" p JOIN "Category" c ON c.id = p."categoryId"
        WHERE p.status = 'APPROVED' AND p.stock <= $1
        ORDER BY p.stock ASC, p."soldCount" DESC
        LIMIT 100`,
      [seuil]
    );
    return {
      seuil,
      nombre: rows.length,
      produits: rows.map((p) => ({ id: p.id, nom: p.name, categorie: p.categorie, stock: p.stock, prix_fcfa: p.price })),
    };
  },
};

const statistiquesVentes: AgentTool = {
  definition: {
    name: "statistiques_ventes",
    description:
      "Statistiques de ventes sur N jours (hors annulées/remboursées) : nombre de commandes, " +
      "chiffre d'affaires (FCFA), panier moyen, top 10 produits par unités vendues.",
    input_schema: {
      type: "object",
      properties: { jours: { type: "integer", minimum: 1, maximum: 365, description: "Défaut 30" } },
    },
  },
  async execute(input) {
    const { jours } = parse(z.object({ jours: z.number().int().min(1).max(365).default(30) }), input);
    const [glob] = await query<{ commandes: number; ca: number; panier_moyen: number }>(
      `SELECT COUNT(*)::int AS commandes,
              COALESCE(SUM(total), 0)::float8 AS ca,
              COALESCE(ROUND(AVG(total)), 0)::float8 AS panier_moyen
         FROM "Order"
        WHERE "createdAt" >= now() - make_interval(days => $1)
          AND status NOT IN ${STATUTS_EXCLUS_SQL}`,
      [jours]
    );
    const top = await query<{ id: string; name: string; categorie: string; unites: number; ca: number; stock: number }>(
      `SELECT p.id, p.name, c.name AS categorie, p.stock,
              SUM(oi.quantity)::int AS unites,
              SUM(oi.quantity * oi."unitPrice")::float8 AS ca
         FROM "OrderItem" oi
         JOIN "Order" o ON o.id = oi."orderId"
         JOIN "Product" p ON p.id = oi."productId"
         JOIN "Category" c ON c.id = p."categoryId"
        WHERE o."createdAt" >= now() - make_interval(days => $1)
          AND o.status NOT IN ${STATUTS_EXCLUS_SQL}
        GROUP BY p.id, p.name, c.name, p.stock
        ORDER BY unites DESC
        LIMIT 10`,
      [jours]
    );
    return {
      periode_jours: jours,
      commandes: glob?.commandes ?? 0,
      chiffre_affaires_fcfa: num(glob?.ca),
      panier_moyen_fcfa: num(glob?.panier_moyen),
      top_produits: top.map((t) => ({
        id: t.id, nom: t.name, categorie: t.categorie, unites: t.unites, ca_fcfa: num(t.ca), stock_actuel: t.stock,
      })),
    };
  },
};

const listerCommandes: AgentTool = {
  definition: {
    name: "lister_commandes",
    description:
      "Liste les commandes récentes avec l'email du client. Filtre optionnel par statut " +
      `(${STATUTS.join(", ")}). bloquees=true : seulement les commandes en attente/confirmées ` +
      `sans mouvement depuis ${SEUIL_BLOCAGE_HEURES.enAttente} h, ou expédiées depuis plus de ` +
      `${SEUIL_BLOCAGE_HEURES.expediee / 24} jours.`,
    input_schema: {
      type: "object",
      properties: {
        statut: { type: "string", enum: [...STATUTS] },
        bloquees: { type: "boolean", description: "Uniquement les commandes bloquées" },
        limite: { type: "integer", minimum: 1, maximum: 100, description: "Défaut 30" },
      },
    },
  },
  async execute(input) {
    const { statut, bloquees, limite } = parse(
      z.object({
        statut: z.enum(STATUTS).optional(),
        bloquees: z.boolean().default(false),
        limite: z.number().int().min(1).max(100).default(30),
      }),
      input
    );
    const rows = await query<{
      id: string; status: string; total: number; createdAt: Date; updatedAt: Date;
      email: string | null; client: string; nb_articles: number;
    }>(
      `SELECT o.id, o.status::text AS status, o.total, o."createdAt", o."updatedAt",
              u.email, u.name AS client,
              (SELECT COALESCE(SUM(quantity), 0)::int FROM "OrderItem" WHERE "orderId" = o.id) AS nb_articles
         FROM "Order" o
         JOIN "User" u ON u.id = o."userId"
        WHERE ($1::text IS NULL OR o.status::text = $1)
          AND (NOT $2::boolean
               OR (o.status IN ('PENDING_CASH', 'CONFIRMED') AND o."updatedAt" < now() - make_interval(hours => $3))
               OR (o.status = 'SHIPPED' AND o."updatedAt" < now() - make_interval(hours => $4)))
        ORDER BY o."createdAt" ${bloquees ? "ASC" : "DESC"}
        LIMIT $5`,
      [statut ?? null, bloquees, SEUIL_BLOCAGE_HEURES.enAttente, SEUIL_BLOCAGE_HEURES.expediee, limite]
    );
    return {
      nombre: rows.length,
      commandes: rows.map((o) => ({
        id: o.id, statut: o.status, statut_libelle: LIBELLES_STATUT[o.status] ?? o.status,
        total_fcfa: o.total, client: o.client, email: o.email, articles: o.nb_articles,
        creee_le: o.createdAt, derniere_mise_a_jour: o.updatedAt,
      })),
    };
  },
};

async function articlesCommande(orderId: string) {
  return query<{ produit_id: string; nom: string; quantite: number; prix_unitaire_fcfa: number }>(
    `SELECT oi."productId" AS produit_id, p.name AS nom, oi.quantity AS quantite,
            oi."unitPrice" AS prix_unitaire_fcfa
       FROM "OrderItem" oi
       JOIN "Product" p ON p.id = oi."productId"
      WHERE oi."orderId" = $1`,
    [orderId]
  );
}

const detailCommande: AgentTool = {
  definition: {
    name: "detail_commande",
    description: "Détail d'une commande : statut, montants (FCFA), client (nom, email, téléphone) et articles.",
    input_schema: {
      type: "object",
      properties: { id: { type: "string", description: "Identifiant (numéro) de la commande" } },
      required: ["id"],
    },
  },
  async execute(input) {
    const { id } = parse(z.object({ id: z.string().min(1).max(100) }), input);
    const [o] = await query<{
      id: string; status: string; subtotal: number; shipping: number; discount: number; total: number;
      shippingMode: string; couponCode: string | null; notes: string | null; paymentMethod: string;
      createdAt: Date; updatedAt: Date; client: string; email: string | null; phone: string | null;
    }>(
      `SELECT o.id, o.status::text AS status, o.subtotal, o.shipping, o.discount, o.total,
              o."shippingMode", o."couponCode", o.notes, o."paymentMethod",
              o."createdAt", o."updatedAt", u.name AS client, u.email, u.phone
         FROM "Order" o JOIN "User" u ON u.id = o."userId"
        WHERE o.id = $1`,
      [id.trim()]
    );
    if (!o) return { erreur: "Commande introuvable" };
    return {
      id: o.id, statut: o.status, statut_libelle: LIBELLES_STATUT[o.status] ?? o.status,
      paiement: o.paymentMethod, mode_livraison: o.shippingMode,
      sous_total_fcfa: o.subtotal, livraison_fcfa: o.shipping, remise_fcfa: o.discount, total_fcfa: o.total,
      coupon: o.couponCode, notes_client: o.notes, creee_le: o.createdAt, derniere_mise_a_jour: o.updatedAt,
      client: { nom: o.client, email: o.email, telephone: o.phone },
      articles: await articlesCommande(o.id),
    };
  },
};

const historiqueClient: AgentTool = {
  definition: {
    name: "historique_client",
    description: "Profil d'un client (par email) et ses 20 dernières commandes, avec total dépensé.",
    input_schema: {
      type: "object",
      properties: { email: { type: "string", description: "Email du client" } },
      required: ["email"],
    },
  },
  async execute(input) {
    const { email } = parse(z.object({ email: z.string().email().max(200) }), input);
    const [u] = await query<{ id: string; name: string; email: string; phone: string | null; createdAt: Date }>(
      `SELECT id, name, email, phone, "createdAt" FROM "User" WHERE lower(email) = lower($1) LIMIT 1`,
      [email.trim()]
    );
    if (!u) return { erreur: "Aucun client avec cet email" };
    const commandes = await query<{ id: string; status: string; total: number; createdAt: Date; nb_articles: number }>(
      `SELECT o.id, o.status::text AS status, o.total, o."createdAt",
              (SELECT COALESCE(SUM(quantity), 0)::int FROM "OrderItem" WHERE "orderId" = o.id) AS nb_articles
         FROM "Order" o WHERE o."userId" = $1
        ORDER BY o."createdAt" DESC LIMIT 20`,
      [u.id]
    );
    const [tot] = await query<{ nb: number; depense: number; derniere: Date | null }>(
      `SELECT COUNT(*)::int AS nb, COALESCE(SUM(total), 0)::float8 AS depense, MAX("createdAt") AS derniere
         FROM "Order" WHERE "userId" = $1 AND status NOT IN ${STATUTS_EXCLUS_SQL}`,
      [u.id]
    );
    return {
      client: { nom: u.name, email: u.email, telephone: u.phone, inscrit_le: u.createdAt },
      commandes_valides: tot?.nb ?? 0,
      total_depense_fcfa: num(tot?.depense),
      derniere_commande: tot?.derniere ?? null,
      commandes: commandes.map((c) => ({
        id: c.id, statut: c.status, statut_libelle: LIBELLES_STATUT[c.status] ?? c.status,
        total_fcfa: c.total, articles: c.nb_articles, date: c.createdAt,
      })),
    };
  },
};

const proposerDescriptionProduit: AgentTool = {
  definition: {
    name: "proposer_description_produit",
    description:
      "Enregistre une NOUVELLE description pour un produit, en attente de validation humaine. " +
      "N'écrit pas directement dans le catalogue : un administrateur doit la valider.",
    input_schema: {
      type: "object",
      properties: {
        id: { type: "string", description: "Identifiant du produit" },
        description: { type: "string", minLength: 20, maxLength: 5000, description: "Description complète proposée" },
      },
      required: ["id", "description"],
    },
  },
  async execute(input, ctx) {
    const { id, description } = parse(
      z.object({ id: z.string().min(1).max(100), description: z.string().trim().min(20).max(5000) }),
      input
    );
    const [p] = await query<{ id: string; name: string; description: string }>(
      `SELECT id, name, description FROM "Product" WHERE id = $1`,
      [id]
    );
    if (!p) return { erreur: "Produit introuvable" };
    await query(
      `INSERT INTO agents.agent_actions (agent, type, payload) VALUES ($1, 'description_produit', $2::jsonb)`,
      [
        ctx.agentId,
        JSON.stringify({
          produit_id: p.id,
          produit_nom: p.name,
          description_actuelle: p.description,
          description_proposee: description,
        }),
      ]
    );
    return { resultat: "Proposition enregistrée, en attente de validation." };
  },
};

// ─── Outils (version publique — widget client) ───────────────────────────────

const rechercherProduitsPublic: AgentTool = {
  definition: {
    name: "rechercher_produits",
    description:
      "Recherche des produits disponibles à la vente par mots-clés. Renvoie nom, catégorie, " +
      "prix (FCFA), disponibilité et lien. 8 résultats max.",
    input_schema: {
      type: "object",
      properties: { recherche: { type: "string", description: "Mots-clés, ex. « téléphone Samsung »" } },
      required: ["recherche"],
    },
  },
  async execute(input) {
    const { recherche } = parse(z.object({ recherche: z.string().max(200) }), input);
    const rows = await query<ProduitRow>(RECHERCHE_SQL(true), [motsRecherche(recherche), 8]);
    return {
      produits: rows.map((p) => ({
        id: p.id, nom: p.name, categorie: p.categorie, marque: p.brand,
        prix_fcfa: p.price, prix_barre_fcfa: p.originalPrice, disponible: p.stock > 0,
        lien: `/produit/${p.slug}`,
      })),
    };
  },
};

const ficheProduitPublic: AgentTool = {
  definition: {
    name: "fiche_produit",
    description: "Fiche d'un produit (par id ou slug) : description, prix (FCFA), disponibilité, note.",
    input_schema: {
      type: "object",
      properties: { id: { type: "string", description: "Identifiant ou slug du produit" } },
      required: ["id"],
    },
  },
  async execute(input) {
    const { id } = parse(z.object({ id: z.string().min(1).max(200) }), input);
    const [p] = await query<FicheRow>(FICHE_SQL(true), [id]);
    if (!p) return { erreur: "Produit introuvable" };
    return {
      id: p.id, nom: p.name, categorie: p.categorie, marque: p.brand,
      description: p.description.slice(0, 1500), prix_fcfa: p.price, prix_barre_fcfa: p.originalPrice,
      disponible: p.stock > 0, note_moyenne: p.avgRating, nombre_avis: p.reviewCount,
      vente_flash: p.isFlashSale ? { fin: p.flashSaleEndsAt } : null, lien: `/produit/${p.slug}`,
    };
  },
};

const statutCommandePublic: AgentTool = {
  definition: {
    name: "statut_commande_public",
    description:
      "Statut d'une commande pour le client. Exige le numéro de commande ET l'email utilisé " +
      "pour commander. Renvoie statut, date, total et articles.",
    input_schema: {
      type: "object",
      properties: {
        numero: { type: "string", description: "Numéro de commande" },
        email: { type: "string", description: "Email du compte ayant passé la commande" },
      },
      required: ["numero", "email"],
    },
  },
  async execute(input) {
    const { numero, email } = parse(
      z.object({ numero: z.string().min(1).max(100), email: z.string().email().max(200) }),
      input
    );
    const [o] = await query<{ id: string; status: string; total: number; createdAt: Date }>(
      `SELECT o.id, o.status::text AS status, o.total, o."createdAt"
         FROM "Order" o JOIN "User" u ON u.id = o."userId"
        WHERE o.id = $1 AND lower(u.email) = lower($2)`,
      [numero.trim(), email.trim()]
    );
    // Même réponse que le numéro OU l'email soit faux : rien ne fuit.
    if (!o) return { erreur: "Aucune commande ne correspond à ce numéro et cet email." };
    const articles = await articlesCommande(o.id);
    return {
      statut: LIBELLES_STATUT[o.status] ?? o.status,
      date: o.createdAt,
      total_fcfa: o.total,
      articles: articles.map((a) => ({ nom: a.nom, quantite: a.quantite, prix_unitaire_fcfa: a.prix_unitaire_fcfa })),
    };
  },
};

// ─── Registres ───────────────────────────────────────────────────────────────

export const ADMIN_TOOLS: Record<string, AgentTool> = {
  rechercher_produits: rechercherProduits,
  fiche_produit: ficheProduit,
  stock_faible: stockFaible,
  statistiques_ventes: statistiquesVentes,
  lister_commandes: listerCommandes,
  detail_commande: detailCommande,
  historique_client: historiqueClient,
  proposer_description_produit: proposerDescriptionProduit,
};

export const PUBLIC_TOOLS: Record<string, AgentTool> = {
  rechercher_produits: rechercherProduitsPublic,
  fiche_produit: ficheProduitPublic,
  statut_commande_public: statutCommandePublic,
};

export type AdminToolName = keyof typeof ADMIN_TOOLS;
