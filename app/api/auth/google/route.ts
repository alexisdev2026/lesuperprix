import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({
  credential: z.string().min(1),
});

// Décode un JWT Google sans vérification de signature (mock — en prod, vérifier avec Google)
function decodeGoogleJwt(token: string) {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
    return payload as { sub: string; email: string; name: string; picture?: string; given_name?: string };
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  let data: z.infer<typeof schema>;
  try { data = schema.parse(await req.json()); }
  catch { return NextResponse.json({ error: "Données invalides." }, { status: 400 }); }

  const payload = decodeGoogleJwt(data.credential);
  if (!payload?.email) {
    return NextResponse.json({ error: "Token Google invalide." }, { status: 401 });
  }

  const user = {
    id:      `google-${payload.sub}`,
    name:    payload.name,
    email:   payload.email,
    role:    "CUSTOMER",
    addresses: [],
  };

  return NextResponse.json({
    user,
    accessToken:  `mock-google-token-${payload.sub}`,
    refreshToken: `mock-google-refresh-${payload.sub}`,
  });
}
