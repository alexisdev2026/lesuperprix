"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, UserPlus } from "@/lib/icons";
import { z } from "zod";
import { useAuthStore } from "@/store/auth";
import { authApi } from "@/lib/api";
import { User } from "@/types";
import Button from "@/components/ui/Button";
import { FormField, inputCls } from "@/components/ui/FormField";
import AuthLayout from "@/components/layout/AuthLayout";
import GoogleAuthButton from "@/components/auth/GoogleAuthButton";

const registerSchema = z
  .object({
    firstName: z.string().min(2, "Prénom requis (min. 2 caractères)"),
    lastName: z.string().min(2, "Nom requis (min. 2 caractères)"),
    email: z.string().email("Adresse email invalide"),
    phone: z
      .string()
      .regex(/^(\+225|225)?[0-9]{10}$/, "Numéro invalide — ex: 0701234567")
      .optional()
      .or(z.literal("")),
    password: z.string().min(8, "Le mot de passe doit contenir au moins 8 caractères"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Les mots de passe ne correspondent pas",
    path: ["confirmPassword"],
  });

type RegisterForm = z.infer<typeof registerSchema>;
type FormErrors = Partial<Record<keyof RegisterForm, string>>;

function InscriptionForm() {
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
      const dest = user.role === "ADMIN" ? "/admin" : user.role === "VENDOR" ? "/vendeur" : "/compte";
      router.replace(redirect ?? dest);
    }
  }, [isAuthenticated, user, router, redirect]);

  const [form, setForm] = useState<RegisterForm>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [apiError, setApiError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const setField = <K extends keyof RegisterForm>(key: K, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
    if (apiError) setApiError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = registerSchema.safeParse(form);
    if (!result.success) {
      const newErrors: FormErrors = {};
      result.error.errors.forEach((err) => {
        const key = err.path[0] as keyof RegisterForm;
        if (!newErrors[key]) newErrors[key] = err.message;
      });
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    setApiError("");

    try {
      const response = await authApi.register({
        name: `${result.data.firstName} ${result.data.lastName}`,
        email: result.data.email,
        password: result.data.password,
        phone: result.data.phone || undefined,
      });
      setUser(response.user as User, response.accessToken, response.refreshToken);
      router.push(redirect ?? "/compte");
    } catch {
      setApiError(
        "Impossible de créer le compte. Cet email est peut-être déjà utilisé."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100/80 p-6 sm:p-8 space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-extrabold text-gray-900">
          Créer un compte
        </h1>
        <p className="text-sm text-gray-500 font-sans">
          Rejoignez Le Super Prix — livraison partout en Côte d'Ivoire
        </p>
      </div>

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-4">
              <FormField label="Prénom" error={errors.firstName} required htmlFor="reg-firstName">
                <input
                  id="reg-firstName"
                  type="text"
                  value={form.firstName}
                  onChange={(e) => setField("firstName", e.target.value)}
                  placeholder="Kouamé"
                  autoComplete="given-name"
                  className={inputCls(errors.firstName)}
                />
              </FormField>
              <FormField label="Nom" error={errors.lastName} required htmlFor="reg-lastName">
                <input
                  id="reg-lastName"
                  type="text"
                  value={form.lastName}
                  onChange={(e) => setField("lastName", e.target.value)}
                  placeholder="Brou"
                  autoComplete="family-name"
                  className={inputCls(errors.lastName)}
                />
              </FormField>
            </div>

            <FormField label="Email" error={errors.email} required htmlFor="reg-email">
              <input
                id="reg-email"
                type="email"
                value={form.email}
                onChange={(e) => setField("email", e.target.value)}
                placeholder="kouame@exemple.ci"
                autoComplete="email"
                className={inputCls(errors.email)}
              />
            </FormField>

            <FormField
              label="Téléphone"
              error={errors.phone}
              hint="Optionnel — pour le suivi de livraison"
              htmlFor="reg-phone"
            >
              <div className="flex gap-2">
                <span className="border border-gray-200 rounded-xl px-4 py-3 text-sm font-sans text-gray-500 bg-gray-50 flex items-center flex-shrink-0">
                  +225
                </span>
                <input
                  id="reg-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setField("phone", e.target.value)}
                  placeholder="07 01 23 45 67"
                  autoComplete="tel"
                  className={`${inputCls(errors.phone)} flex-1`}
                />
              </div>
            </FormField>

            <FormField label="Mot de passe" error={errors.password} required htmlFor="reg-password">
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => setField("password", e.target.value)}
                  placeholder="8 caractères minimum"
                  autoComplete="new-password"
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

            <FormField label="Confirmer le mot de passe" error={errors.confirmPassword} required htmlFor="reg-confirm">
              <div className="relative">
                <input
                  id="reg-confirm"
                  type={showConfirm ? "text" : "password"}
                  value={form.confirmPassword}
                  onChange={(e) => setField("confirmPassword", e.target.value)}
                  placeholder="Répétez votre mot de passe"
                  autoComplete="new-password"
                  className={`${inputCls(errors.confirmPassword)} pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  aria-label={showConfirm ? "Masquer la confirmation" : "Afficher la confirmation"}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </FormField>

            {apiError && (
              <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                <p className="text-xs text-red-600 font-sans">{apiError}</p>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={loading}
              className="w-full"
            >
              <UserPlus size={16} />
              Créer mon compte
            </Button>
          </form>

          {/* Séparateur Google */}
          <div className="relative flex items-center gap-3">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-gray-400 font-sans whitespace-nowrap">ou continuer avec</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          <GoogleAuthButton
            label="S'inscrire avec Google"
            redirectTo={redirect ?? "/compte"}
          />

          <div className="bg-[#E8F5E9] border border-green-100 rounded-xl px-4 py-3 text-center">
            <p className="text-xs text-[#1B5E20] font-semibold font-sans">
              Paiement Cash à la Livraison uniquement — aucune carte requise
            </p>
          </div>

      {/* Login link */}
      <p className="text-center text-sm font-sans text-gray-600">
        Déjà un compte ?{" "}
        <Link
          href={redirect ? `/connexion?redirect=${encodeURIComponent(redirect)}` : "/connexion"}
          className="text-brand-orange font-semibold hover:underline"
        >
          Se connecter
        </Link>
      </p>
    </div>
  );
}

export default function InscriptionPage() {
  return (
    <AuthLayout>
      <Suspense fallback={null}>
        <InscriptionForm />
      </Suspense>
    </AuthLayout>
  );
}
