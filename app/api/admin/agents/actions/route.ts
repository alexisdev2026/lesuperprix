import { NextRequest, NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/agents/auth";
import { query } from "@/lib/agents/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export interface AgentActionDTO {
  id: string;
  agent: string;
  type: string;
  statut: "en_attente" | "validee" | "refusee";
  created_at: string;
  produit_id: string | null;
  produit_nom: string | null;
  /** Description actuellement en ligne (peut avoir changé depuis la proposition). */
  description_actuelle: string | null;
  description_proposee: string | null;
}

/** GET ?statut=en_attente (défaut) | validee | refusee | toutes */
export async function GET(req: NextRequest) {
  const admin = await verifyAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: "Non autorisé", code: "UNAUTHORIZED", statusCode: 401 }, { status: 401 });
  }

  const statut = req.nextUrl.searchParams.get("statut") ?? "en_attente";
  const filtre = ["en_attente", "validee", "refusee"].includes(statut) ? statut : null;

  try {
    const rows = await query<AgentActionDTO>(
      `SELECT a.id::text, a.agent, a.type, a.statut, a.created_at,
              a.payload->>'produit_id'           AS produit_id,
              COALESCE(p.name, a.payload->>'produit_nom') AS produit_nom,
              COALESCE(p.description, a.payload->>'description_actuelle') AS description_actuelle,
              a.payload->>'description_proposee' AS description_proposee
         FROM agents.agent_actions a
         LEFT JOIN "Product" p ON p.id = a.payload->>'produit_id'
        WHERE ($1::text IS NULL OR a.statut = $1)
        ORDER BY a.created_at DESC
        LIMIT 100`,
      [filtre]
    );
    const [{ n }] = await query<{ n: number }>(
      `SELECT COUNT(*)::int AS n FROM agents.agent_actions WHERE statut = 'en_attente'`
    );
    return NextResponse.json({ data: rows, en_attente: n });
  } catch (err) {
    console.error(JSON.stringify({ level: "error", scope: "agent_actions", error: String(err) }));
    return NextResponse.json(
      { error: "Impossible de charger les actions", code: "DB_ERROR", statusCode: 500 },
      { status: 500 }
    );
  }
}
