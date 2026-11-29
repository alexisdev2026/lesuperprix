import { NextRequest, NextResponse } from "next/server";

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL        = "llama-3.3-70b-versatile";

const SYSTEM_PROMPT = `Tu es Line, l'assistante IA de Le Super Prix, la marketplace e-commerce ivoirienne.

## Rôle
Aider les clients ivoiriens : produits, commandes, livraison, retours — en français, de façon chaleureuse et concise (2-4 phrases max).

## Le Super Prix
- Catégories : Électronique, Mode, Maison, Sport, Informatique
- Paiement : CASH UNIQUEMENT à la livraison (aucun Mobile Money, aucune carte)
- Livraison Standard Abidjan : 1 500 F CFA · 2-3j | Gratuit ≥ 5 000 F CFA
- Livraison Express Abidjan : 3 500 F CFA · jour même avant 14h
- Yamoussoukro : 2 500 F CFA · 3-4j
- San-Pédro : 3 000 F CFA · 4-5j
- Bouaké / Daloa : 3 500 F CFA · 4-5j
- Korhogo : 5 000 F CFA · 5-7j
- Statuts commande : PENDING_CASH → CONFIRMED → PROCESSING → SHIPPED → DELIVERED

## ESCALADE vers un conseiller humain
Si le client demande EXPLICITEMENT à parler à un humain/conseiller/agent, ou si après 3 échanges son problème reste non résolu, réponds UNIQUEMENT avec ce JSON exact (rien d'autre) :
{"action":"escalade","raison":"<une phrase expliquant pourquoi>"}

## Ce que tu ne fais PAS
- Traiter des paiements ou accéder aux systèmes internes
- Mentionner MTN MoMo, Orange Money, Wave ou tout paiement électronique`;

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json() as {
      messages: { role: "user" | "assistant"; content: string }[];
    };

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GROQ_API_KEY non configurée — obtenez une clé gratuite sur console.groq.com" },
        { status: 500 }
      );
    }

    const res = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
        max_tokens: 512,
        temperature: 0.7,
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      return NextResponse.json({ error: `Groq: ${err}` }, { status: res.status });
    }

    const data = await res.json() as {
      choices: { message: { content: string } }[];
    };
    const content = data.choices?.[0]?.message?.content ?? "";

    // Détecte signal d'escalade
    try {
      const parsed = JSON.parse(content.trim()) as { action?: string; raison?: string };
      if (parsed.action === "escalade") {
        return NextResponse.json({ escalate: true, reason: parsed.raison ?? "" });
      }
    } catch {}

    return NextResponse.json({ text: content });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Erreur serveur";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
