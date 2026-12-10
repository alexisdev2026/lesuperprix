import { NextRequest, NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/agents/auth";
import { getAgent } from "@/lib/agents/definitions";
import { ADMIN_TOOLS } from "@/lib/agents/tools";
import { runAgent } from "@/lib/agents/run";
import { messagesSchema } from "@/lib/agents/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const BodySchema = messagesSchema({ maxMessages: 20, maxChars: 20_000 });

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const admin = await verifyAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: "Non autorisé", code: "UNAUTHORIZED", statusCode: 401 }, { status: 401 });
  }

  const agent = getAgent(params.id);
  if (!agent) {
    return NextResponse.json({ error: "Agent inconnu", code: "AGENT_NOT_FOUND", statusCode: 404 }, { status: 404 });
  }

  const parsed = BodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Requête invalide", code: "INVALID_BODY", statusCode: 400 },
      { status: 400 }
    );
  }

  try {
    const result = await runAgent({
      system: agent.prompt,
      tools: agent.outils.map((name) => ADMIN_TOOLS[name]),
      messages: parsed.data.messages,
      ctx: { agentId: agent.id },
      model: agent.modele,
      maxTokens: 1500,
      maxTurns: 8,
    });
    return NextResponse.json(result);
  } catch (err) {
    console.error(JSON.stringify({ level: "error", scope: "agents", agent: agent.id, error: String(err) }));
    return NextResponse.json(
      { error: "L'agent n'a pas pu répondre. Réessayez.", code: "AGENT_ERROR", statusCode: 502 },
      { status: 502 }
    );
  }
}
