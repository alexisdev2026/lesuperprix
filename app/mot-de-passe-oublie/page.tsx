"use client";

import { useState } from "react";
import Link from "next/link";
import { z } from "zod";
import { Mail, ArrowLeft, CheckCircle } from "@/lib/icons";
import Button from "@/components/ui/Button";
import { FormField, IconInput } from "@/components/ui/FormField";

const schema = z.object({
  email: z.string().email("Adresse email invalide"),
});

export default function MotDePasseOubliePage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = schema.safeParse({ email });
    if (!result.success) {
      setError(result.error.errors[0].message);
      return;
    }
    setError("");
    setLoading(true);
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api"}/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
    } finally {
      setLoading(false);
      setSent(true);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 space-y-6">
          {/* Logo */}
          <div className="text-center">
            <Link href="/">
              <span className="font-display text-2xl font-extrabold tracking-tight">
                <span className="text-brand-navy">Le Super</span><span className="text-brand-orange"> Prix.</span>
              </span>
            </Link>
          </div>

          {sent ? (
            <div className="text-center space-y-4 py-4">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto">
                <CheckCircle size={32} className="text-green-600" />
              </div>
              <h1 className="font-display text-xl font-extrabold text-gray-900">
                Email envoyé !
              </h1>
              <p className="text-sm text-gray-500">
                Si un compte existe pour <strong>{email}</strong>, vous recevrez un lien
                de réinitialisation dans quelques minutes.
              </p>
              <p className="text-xs text-gray-400">
                Vérifiez également vos spams.
              </p>
              <Link
                href="/connexion"
                className="inline-flex items-center gap-1.5 text-sm text-brand-orange font-semibold hover:underline"
              >
                <ArrowLeft size={14} />
                Retour à la connexion
              </Link>
            </div>
          ) : (
            <>
              <div className="text-center space-y-1">
                <h1 className="font-display text-xl font-extrabold text-gray-900">
                  Mot de passe oublié
                </h1>
                <p className="text-sm text-gray-500 font-sans">
                  Entrez votre email pour recevoir un lien de réinitialisation.
                </p>
              </div>

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-gray-700 font-sans">
                    Adresse email
                  </label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError("");
                      }}
                      placeholder="kouame@exemple.ci"
                      autoComplete="email"
                      className={`w-full border rounded-lg pl-9 pr-3 py-2.5 text-sm font-sans focus:outline-none transition-colors ${
                        error
                          ? "border-red-400 focus:border-red-500"
                          : "border-gray-200 focus:border-brand-orange"
                      }`}
                    />
                  </div>
                  {error && <p className="text-xs text-red-500 font-sans">{error}</p>}
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={loading}
                  className="w-full"
                >
                  Envoyer le lien
                </Button>
              </form>

              <p className="text-center text-sm font-sans text-gray-500">
                <Link
                  href="/connexion"
                  className="inline-flex items-center gap-1 text-brand-orange font-semibold hover:underline"
                >
                  <ArrowLeft size={13} />
                  Retour à la connexion
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
