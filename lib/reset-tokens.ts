import crypto from "crypto";

const tokens = new Map<string, { email: string; expires: number }>();

export function createResetToken(email: string): string {
  const token = crypto.randomBytes(32).toString("hex");
  tokens.set(token, { email, expires: Date.now() + 60 * 60_000 }); // 1h
  return token;
}

export function consumeResetToken(token: string): string | null {
  const entry = tokens.get(token);
  if (!entry || Date.now() > entry.expires) {
    tokens.delete(token);
    return null;
  }
  tokens.delete(token);
  return entry.email;
}

export function peekResetToken(token: string): string | null {
  const entry = tokens.get(token);
  if (!entry || Date.now() > entry.expires) return null;
  return entry.email;
}
