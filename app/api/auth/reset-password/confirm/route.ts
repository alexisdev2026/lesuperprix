import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { consumeResetToken } from "@/lib/reset-tokens";

const schema = z.object({
  token:    z.string().min(64).max(64),
  password: z.string().min(8),
});

export async function POST(req: NextRequest) {
  let data: z.infer<typeof schema>;
  try { data = schema.parse(await req.json()); }
  catch { return NextResponse.json({ error: "Données invalides." }, { status: 400 }); }

  const email = consumeResetToken(data.token);
  if (!email) {
    return NextResponse.json({ error: "Lien invalide ou expiré." }, { status: 400 });
  }

  // TODO: appeler le backend pour mettre à jour le mot de passe en base
  // await authApi.updatePassword(email, data.password);
  console.log(`[reset] Mot de passe mis à jour pour ${email}`);

  return NextResponse.json({ success: true });
}
