import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyAdmin } from "@/lib/agents/auth";
import { withTransaction } from "@/lib/agents/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BodySchema = z.object({ decision: z.enum(["valider", "refuser"]) });

/** Valide ou refuse une action proposée par un agent. Seul « valider » écrit dans "Product". */
export async function POST(req: NextRequest, { params }: { params: { actionId: string } }) {
  const admin = await verifyAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: "Non autorisé", code: "UNAUTHORIZED", statusCode: 401 }, { status: 401 });
  }

  if (!/^\d{1,18}$/.test(params.actionId)) {
    return NextResponse.json({ error: "Action inconnue", code: "NOT_FOUND", statusCode: 404 }, { status: 404 });
  }

  const parsed = BodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Décision invalide", code: "INVALID_BODY", statusCode: 400 }, { status: 400 });
  }
  const { decision } = parsed.data;
  const decidedBy = admin.email ?? admin.id;

  try {
    const outcome = await withTransaction(async (db) => {
      // Verrouille la ligne : empêche une double validation simultanée
      const { rows } = await db.query<{ type: string; statut: string; payload: Record<string, unknown> }>(
        `SELECT type, statut, payload FROM agents.agent_actions WHERE id = $1 FOR UPDATE`,
        [params.actionId]
      );
      const action = rows[0];
      if (!action) return { status: 404, error: "Action inconnue" } as const;
      if (action.statut !== "en_attente") return { status: 409, error: "Action déjà traitée" } as const;

      if (decision === "valider") {
        if (action.type !== "description_produit") {
          return { status: 400, error: "Type d'action non pris en charge" } as const;
        }
        const produitId = action.payload.produit_id;
        const description = action.payload.description_proposee;
        if (typeof produitId !== "string" || typeof description !== "string") {
          return { status: 400, error: "Action mal formée" } as const;
        }
        const upd = await db.query(
          `UPDATE "Product" SET description = $1, "updatedAt" = now() WHERE id = $2`,
          [description, produitId]
        );
        if (upd.rowCount === 0) return { status: 404, error: "Le produit n'existe plus" } as const;
      }

      await db.query(
        `UPDATE agents.agent_actions
            SET statut = $1, decided_at = now(), decided_by = $2
          WHERE id = $3`,
        [decision === "valider" ? "validee" : "refusee", decidedBy, params.actionId]
      );
      return { status: 200 } as const;
    });

    if (outcome.status !== 200) {
      return NextResponse.json(
        { error: outcome.error, code: "ACTION_ERROR", statusCode: outcome.status },
        { status: outcome.status }
      );
    }
    return NextResponse.json({ ok: true, statut: decision === "valider" ? "validee" : "refusee" });
  } catch (err) {
    console.error(JSON.stringify({ level: "error", scope: "agent_actions", error: String(err) }));
    return NextResponse.json({ error: "Erreur serveur", code: "DB_ERROR", statusCode: 500 }, { status: 500 });
  }
}
