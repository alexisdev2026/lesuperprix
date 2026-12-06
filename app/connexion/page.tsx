"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, LogIn } from "@/lib/icons";
import { z } from "zod";
import { useAuthStore } from "@/store/auth";
import { authApi } from "@/lib/api";
import { User } from "@/types";
import Button from "@/components/ui/Button";
import { FormField, inputCls } from "@/components/ui/FormField";
import GoogleAuthButton from "@/components/auth/GoogleAuthButton";
import AuthLayout from "@/components/layout/AuthLayout";

const loginSchema = z.object({
  email: z.string().email("Adresse email invalide"),
  password: z.string().min(6, "Le mot de passe doit contenir au moins 6 caractères"),
});

type LoginForm = z.infer<typeof loginSchema>;
type FormErrors = Partial<Record<keyof LoginForm, string>>;

function redirectByRole(role: string): string {
  if (role === "ADMIN")  return "/admin";
  if (role === "VENDOR") return "/vendeur";
  return "/compte";
}

function ConnexionForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect");
  const { setUser, user, isAuthenticated } = useAuthStore((s) => ({
    setUser:         s.setUser,
    user:            s.user,
    isAuthenticated: s.isAuthenticated,
  }));

  useEffect(() => {
    if (isAuthenticated() && user) {
      router.replace(redirect ?? redirectByRole(user.role));
    }
  }, [isAuthenticated, user, router, redirect]);

  const [form, setForm] = useState<LoginForm>({ email: "", password: "" });
  const [errors, setErrors] = useState<FormErrors>({});
  const [apiError, setApiError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const setField = <K extends keyof LoginForm>(key: K, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
    if (apiError) setApiError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = loginSchema.safeParse(form);
    if (!result.success) {
      const newErrors: FormErrors = {};
      result.error.errors.forEach((err) => {
        const key = err.path[0] as keyof LoginForm;
        newErrors[key] = err.message;
      });
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    setApiError("");

    try {
      const response = await authApi.login(result.data.email, result.data.password);
      setUser(response.user as User, response.accessToken, response.refreshToken);
      // window.location force un rechargement complet pour garantir la bonne hydratation Zustand
      window.location.href = redirect ?? redirectByRole(response.user.role);
    } catch {
      setApiError("Email ou mot de passe incorrect. Vérifiez vos informations.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100/80 p-6 sm:p-8 space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-extrabold text-gray-900">
          Connexion
        </h1>
        <p className="text-sm text-gray-500 font-sans">
          Accédez à votre compte pour suivre vos commandes
        </p>
      </div>

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <FormField label="Email" error={errors.email} required htmlFor="login-email">
              <input
                id="login-email"
                type="email"
                value={form.email}
                onChange={(e) => setField("email", e.target.value)}
                placeholder="kouame@exemple.ci"
                autoComplete="email"
                className={inputCls(errors.email)}
              />
            </FormField>

            <FormField label="Mot de passe" error={errors.password} required htmlFor="login-password">
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => setField("password", e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className={`${inputCls(errors.password)} pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </FormField>

            {/* Forgot password */}
            <div className="flex justify-end -mt-1">
              <Link
                href="/mot-de-passe-oublie"
                className="text-xs text-brand-orange font-sans hover:underline"
              >
                Mot de passe oublié ?
              </Link>
            </div>

            {/* API error */}
            {apiError && (
              <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                <p className="text-xs text-red-600 font-sans">{apiError}</p>
              </div>
            )}

            {/* Submit */}
            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={loading}
              className="w-full"
            >
              <LogIn size={16} />
              Se connecter
            </Button>
          </form>

          {/* Séparateur Google */}
          <div className="relative flex items-center gap-3">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-gray-400 font-sans whitespace-nowrap">ou continuer avec</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          <GoogleAuthButton
            label="Se connecter avec Google"
            redirectTo={redirect ?? "/compte"}
          />

          {/* Cash reminder */}
          <div className="bg-[#E8F5E9] rounded-lg px-3 py-2.5 text-center">
            <p className="text-xs text-[#1B5E20] font-semibold font-sans">
              Paiement Cash à la Livraison uniquement
            </p>
          </div>

      {/* Register link */}
      <p className="text-center text-sm font-sans text-gray-600">
        Pas encore de compte ?{" "}
        <Link
          href={redirect ? `/inscription?redirect=${encodeURIComponent(redirect)}` : "/inscription"}
          className="text-brand-orange font-semibold hover:underline"
        >
          S'inscrire
        </Link>
      </p>
    </div>
  );
}

export default function ConnexionPage() {
  return (
    <AuthLayout>
      <Suspense fallback={null}>
        <ConnexionForm />
      </Suspense>
    </AuthLayout>
  );
}
