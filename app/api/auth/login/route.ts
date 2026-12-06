import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({
  email:    z.string().email(),
  password: z.string().min(1),
});

const MOCK_USERS = [
  {
    email:    "admin@lesuperprix.com",
    password: "Admin@2026!",
    user: { id: "admin-1", name: "Administrateur", email: "admin@lesuperprix.com", role: "ADMIN", addresses: [] },
  },
];

export async function POST(req: NextRequest) {
  let data: z.infer<typeof schema>;
  try { data = schema.parse(await req.json()); }
  catch { return NextResponse.json({ error: "Données invalides." }, { status: 400 }); }

  const match = MOCK_USERS.find(
    (u) => u.email === data.email && u.password === data.password
  );

  if (!match) {
    return NextResponse.json({ error: "Email ou mot de passe incorrect." }, { status: 401 });
  }

  return NextResponse.json({
    user:         match.user,
    accessToken:  "mock-access-token-" + match.user.role.toLowerCase(),
    refreshToken: "mock-refresh-token-" + match.user.id,
  });
}
