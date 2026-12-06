import { NextResponse } from "next/server";
import { transporter } from "@/lib/mail";

export async function GET() {
  try {
    await transporter.verify();
    return NextResponse.json({ ok: true, message: "Connexion SMTP OK" });
  } catch (err: unknown) {
    const error = err instanceof Error ? err.message : String(err);
    return NextResponse.json({
      ok: false,
      error,
      config: {
        host: process.env.SMTP_HOST ?? "mail01.lwspanel.com",
        port: process.env.SMTP_PORT ?? "465",
        user: process.env.SMTP_USER ?? "noreply@lesuperprix.com",
        pass: process.env.SMTP_PASS ? "***défini***" : "NON DÉFINI",
      },
    }, { status: 500 });
  }
}
