import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { sendMail } from "@/lib/mail";

const schema = z.object({
  name:    z.string().trim().min(2).max(100),
  email:   z.string().trim().email().max(200),
  subject: z.string().trim().max(100).optional(),
  message: z.string().trim().min(10).max(1000),
});

// ─── Anti-spam : 5 envois / 15 min / IP (mémoire du process) ────────────────
const WINDOW_MS = 15 * 60_000;
const MAX_HITS  = 5;
const hits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear(); // garde-fou mémoire
  return recent.length > MAX_HITS;
}

// ─── Échappement HTML des saisies utilisateur ───────────────────────────────
const esc = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Trop de messages envoyés. Réessayez dans quelques minutes." },
      { status: 429 }
    );
  }

  let data: z.infer<typeof schema>;
  try {
    data = schema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: "Formulaire invalide." }, { status: 400 });
  }

  try {
    const subject = data.subject || "Nouveau message";

    await sendMail({
      to: process.env.CONTACT_EMAIL ?? "contact@lesuperprix.com",
      subject: `[Contact] ${subject} — ${data.name}`,
      replyTo: data.email,
      text: [
        `Nom   : ${data.name}`,
        `Email : ${data.email}`,
        `Sujet : ${subject}`,
        "",
        data.message,
      ].join("\n"),
      html: `
        <p><strong>Nom :</strong> ${esc(data.name)}</p>
        <p><strong>Email :</strong> ${esc(data.email)}</p>
        <p><strong>Sujet :</strong> ${esc(subject)}</p>
        <hr/>
        <p>${esc(data.message).replace(/\n/g, "<br/>")}</p>
      `,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[contact]", err);
    return NextResponse.json({ error: "Erreur lors de l'envoi." }, { status: 500 });
  }
}
