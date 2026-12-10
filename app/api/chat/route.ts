import { NextRequest, NextResponse } from "next/server";
import { publicConseillerPrompt } from "@/lib/agents/definitions";
import { PUBLIC_TOOLS } from "@/lib/agents/tools";
import { runAgent } from "@/lib/agents/run";
import { messagesSchema } from "@/lib/agents/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const PUBLIC_MODEL = "claude-haiku-5-5";
const BodySchema = messagesSchema({ maxMessages: 12, maxChars: 2_000 });

// ─── Limitation : 20 messages / 10 min / IP (mémoire du processus) ─────────
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 20;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  // Nettoyage occasionnel pour ne pas faire grossir la Map indéfiniment
  if (hits.size > 5_000) {
    hits.forEach((times, key) => {
      if (times.every((t) => now - t >= WINDOW_MS)) hits.delete(key);
    });
  }
  return false;
}

function clientIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    req.ip ||
    "inconnu"
  );
}

export async function POST(req: NextRequest) {
  if (rateLimited(clientIp(req))) {
    return NextResponse.json(
      { error: "Trop de messages. Réessayez dans quelques minutes.", code: "RATE_LIMITED", statusCode: 429 },
      { status: 429 }
    );
  }

  const parsed = BodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Message invalide (2000 caractères maximum).", code: "INVALID_BODY", statusCode: 400 },
      { status: 400 }
    );
  }

  try {
    const { text } = await runAgent({
      system: publicConseillerPrompt(),
      tools: Object.values(PUBLIC_TOOLS),
      messages: parsed.data.messages,
      ctx: { agentId: "vendeur-conseiller-public" },
      model: PUBLIC_MODEL,
      maxTokens: 800,
      maxTurns: 5,
    });
    // On ne renvoie que le texte : jamais la liste des outils utilisés.
    return NextResponse.json({ text });
  } catch (err) {
    console.error(JSON.stringify({ level: "error", scope: "chat-public", error: String(err) }));
    return NextResponse.json(
      { error: "Le conseiller est momentanément indisponible.", code: "AGENT_ERROR", statusCode: 502 },
      { status: 502 }
    );
  }
}
