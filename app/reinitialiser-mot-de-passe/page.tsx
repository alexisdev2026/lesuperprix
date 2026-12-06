"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { z } from "zod";
import { Eye, EyeOff, CheckCircle } from "@/lib/icons";
import Button from "@/components/ui/Button";

const schema = z.object({
  password: z.string().min(8, "Au moins 8 caractères"),
  confirm: z.string(),
}).refine((d) => d.password === d.confirm, {
  message: "Les mots de passe ne correspondent pas",
  path: ["confirm"],
});

function ResetForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");

  const [form, setForm] = useState({ password: "", confirm: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [invalid, setInvalid] = useState(false);

  useEffect(() => { if (!token) setInvalid(true); }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = schema.safeParse(form);
    if (!result.success) {
      const errs: Record<string, string> = {};
      result.error.errors.forEach((err) => { errs[err.path[0]] = err.message; });
      setErrors(errs);
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api"}/auth/reset-password/confirm`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password: result.data.password }),
      });
      if (res.ok) { setDone(true); setTimeout(() => router.push("/connexion"), 3000); }
      else { setInvalid(true); }
    } catch {
      setInvalid(true);
    } finally {
      setLoading(false);
    }
  };

  if (invalid) return (
    <div className="text-center space-y-4 py-4">
      <p className="text-4xl">⏰</p>
      <h1 className="font-display text-xl font-extrabold text-gray-900">Lien expiré</h1>
      <p className="text-sm text-gray-500">Ce lien de réinitialisation est invalide ou a expiré.</p>
      <Link href="/mot-de-passe-oublie" className="inline-block mt-2 text-sm text-brand-orange font-semibold hover:underline">
        Demander un nouveau lien
      </Link>
    </div>
  );

  if (done) return (
    <div className="text-center space-y-4 py-4">
      <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto">
        <CheckCircle size={32} className="text-green-600" />
      </div>
      <h1 className="font-display text-xl font-extrabold text-gray-900">Mot de passe modifié !</h1>
      <p className="text-sm text-gray-500">Redirection vers la connexion…</p>
    </div>
  );

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="space-y-1">
        <label className="text-sm font-semibold text-gray-700">Nouveau mot de passe</label>
        <div className="relative">
          <input
            type={showPwd ? "text" : "password"}
            value={form.password}
            onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            placeholder="••••••••"
            className={`w-full border rounded-lg px-3 pr-11 py-2.5 text-sm font-sans focus:outline-none transition-colors ${errors.password ? "border-red-400" : "border-gray-200 focus:border-brand-orange"}`}
          />
          <button type="button" onClick={() => setShowPwd((v) => !v)}
            aria-label={showPwd ? "Masquer" : "Afficher"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
            {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        {errors.password && <p className="text-xs text-red-500">{errors.password}</p>}
      </div>

      <div className="space-y-1">
        <label className="text-sm font-semibold text-gray-700">Confirmer le mot de passe</label>
        <input
          type="password"
          value={form.confirm}
          onChange={(e) => setForm((f) => ({ ...f, confirm: e.target.value }))}
          placeholder="••••••••"
          className={`w-full border rounded-lg px-3 py-2.5 text-sm font-sans focus:outline-none transition-colors ${errors.confirm ? "border-red-400" : "border-gray-200 focus:border-brand-orange"}`}
        />
        {errors.confirm && <p className="text-xs text-red-500">{errors.confirm}</p>}
      </div>

      <Button type="submit" variant="primary" size="lg" loading={loading} className="w-full">
        Enregistrer le nouveau mot de passe
      </Button>
    </form>
  );
}

export default function ReinitialisationPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-gray-100 p-8 space-y-6">
        <div className="text-center">
          <Link href="/">
            <span className="font-display text-2xl font-extrabold">
              <span className="text-brand-navy">Le Super</span><span className="text-brand-orange"> Prix.</span>
            </span>
          </Link>
          <h1 className="mt-4 font-display text-xl font-extrabold text-gray-900">Nouveau mot de passe</h1>
          <p className="text-sm text-gray-500 mt-1">Choisissez un mot de passe sécurisé (8 caractères min.)</p>
        </div>
        <Suspense fallback={null}>
          <ResetForm />
        </Suspense>
      </div>
    </div>
  );
}
