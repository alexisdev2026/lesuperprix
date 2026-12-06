import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    data: [
      {
        id: "admin-1",
        name: "Administrateur",
        email: "admin@lesuperprix.com",
        role: "ADMIN",
        active: true,
        createdAt: new Date().toISOString(),
      },
    ],
    meta: { total: 1, page: 1, pages: 1, limit: 20 },
  });
}
