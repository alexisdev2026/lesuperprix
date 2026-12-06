import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { sendMail } from "@/lib/mail";
import { createResetToken } from "@/lib/reset-tokens";
import { resetPasswordEmail } from "@/lib/email-templates";

const schema = z.object({ email: z.string().trim().email() });

const WINDOW_MS = 15 * 60_000;
const hits = new Map<string, number[]>();
function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 3;
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (isRateLimited(ip)) return NextResponse.json({ success: true });

  let data: z.infer<typeof schema>;
  try { data = schema.parse(await req.json()); }
  catch { return NextResponse.json({ error: "Email invalide." }, { status: 400 }); }

  try {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
    const token = createResetToken(data.email);
    const resetUrl = `${baseUrl}/reinitialiser-mot-de-passe?token=${token}`;

    await sendMail({
      to: data.email,
      subject: "Réinitialisation de mot de passe — Le Super Prix",
      html: resetPasswordEmail(resetUrl),
    });
  } catch (err) {
    console.error("[reset-password]", err);
  }

  return NextResponse.json({ success: true });
}
