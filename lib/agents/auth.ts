import "server-only";
import type { NextRequest } from "next/server";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";

export interface AdminUser {
  id: string;
  email: string | null;
}

/**
 * Vérifie le jeton JWT du backend (en-tête Authorization: Bearer)
 * en appelant GET /auth/me, et exige le rôle ADMIN.
 */
export async function verifyAdmin(req: NextRequest): Promise<AdminUser | null> {
  const header = req.headers.get("authorization") ?? "";
  if (!header.startsWith("Bearer ") || header.length < 20) return null;

  try {
    const res = await fetch(`${API}/auth/me`, {
      headers: { Authorization: header },
      cache: "no-store",
      signal: AbortSignal.timeout(5_000),
    });
    if (!res.ok) return null;
    const user = (await res.json()) as { id?: string; email?: string | null; role?: string } | null;
    if (!user?.id || user.role !== "ADMIN") return null;
    return { id: user.id, email: user.email ?? null };
  } catch {
    return null;
  }
}
