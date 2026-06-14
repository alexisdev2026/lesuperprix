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
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 space-y-6">
          {/* Logo */}
          <div className="text-center">
            <Link href="/">
              <span className="font-display text-2xl font-extrabold text-brand-orange tracking-tight">
                Ofonanci CI
              </span>
            </Link>
          </div>

          <div className="text-center space-y-1">
            <h1 className="font-display text-xl font-extrabold text-gray-900">
              Créer un compte
            </h1>
            <p className="text-sm text-gray-500 font-sans">
              Rejoignez Ofonanci — livraison partout en Côte d'Ivoire
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {/* First + Last name */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-sm font-semibold text-gray-700 font-sans">
                  Prénom <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.firstName}
                  onChange={(e) => setField("firstName", e.target.value)}
                  placeholder="Kouamé"
                  autoComplete="given-name"
                  className={`w-full border rounded-lg px-3 py-2.5 text-sm font-sans focus:outline-none transition-colors ${
                    errors.firstName
                      ? "border-red-400 focus:border-red-500"
                      : "border-gray-200 focus:border-brand-orange"
                  }`}
                />
                {errors.firstName && (
                  <p className="text-xs text-red-500 font-sans">{errors.firstName}</p>
                )}
              </div>
              <div className="space-y-1">
                <label className="text-sm font-semibold text-gray-700 font-sans">
                  Nom <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.lastName}
                  onChange={(e) => setField("lastName", e.target.value)}
                  placeholder="Brou"
                  autoComplete="family-name"
                  className={`w-full border rounded-lg px-3 py-2.5 text-sm font-sans focus:outline-none transition-colors ${
                    errors.lastName
                      ? "border-red-400 focus:border-red-500"
                      : "border-gray-200 focus:border-brand-orange"
                  }`}
                />
                {errors.lastName && (
                  <p className="text-xs text-red-500 font-sans">{errors.lastName}</p>
                )}
              </div>
            </div>

            {/* Email */}
            <div className="space-y-1">
              <label className="text-sm font-semibold text-gray-700 font-sans">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setField("email", e.target.value)}
                placeholder="kouame@exemple.ci"
                autoComplete="email"
                className={`w-full border rounded-lg px-3 py-2.5 text-sm font-sans focus:outline-none transition-colors ${
                  errors.email
                    ? "border-red-400 focus:border-red-500"
                    : "border-gray-200 focus:border-brand-orange"
                }`}
              />
              {errors.email && (
                <p className="text-xs text-red-500 font-sans">{errors.email}</p>
              )}
            </div>

            {/* Phone */}
            <div className="space-y-1">
              <label className="text-sm font-semibold text-gray-700 font-sans">
                Téléphone{" "}
                <span className="text-gray-400 font-normal">(optionnel)</span>
              </label>
              <div className="flex gap-2">
                <span className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm font-sans text-gray-500 bg-gray-50 flex items-center">
                  +225
                </span>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setField("phone", e.target.value)}
                  placeholder="07 01 23 45 67"
                  autoComplete="tel"
                  className={`flex-1 border rounded-lg px-3 py-2.5 text-sm font-sans focus:outline-none transition-colors ${
                    errors.phone
                      ? "border-red-400 focus:border-red-500"
                      : "border-gray-200 focus:border-brand-orange"
                  }`}
                />
              </div>
              {errors.phone && (
                <p className="text-xs text-red-500 font-sans">{errors.phone}</p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-1">
              <label className="text-sm font-semibold text-gray-700 font-sans">
                Mot de passe <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => setField("password", e.target.value)}
                  placeholder="8 caractères minimum"
                  autoComplete="new-password"
                  className={`w-full border rounded-lg px-3 py-2.5 pr-10 text-sm font-sans focus:outline-none transition-colors ${
                    errors.password
                      ? "border-red-400 focus:border-red-500"
                      : "border-gray-200 focus:border-brand-orange"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-red-500 font-sans">{errors.password}</p>
              )}
            </div>

            {/* Confirm password */}
            <div className="space-y-1">
              <label className="text-sm font-semibold text-gray-700 font-sans">
                Confirmer le mot de passe <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showConfirm ? "text" : "password"}
                  value={form.confirmPassword}
                  onChange={(e) => setField("confirmPassword", e.target.value)}
                  placeholder="Répétez votre mot de passe"
                  autoComplete="new-password"
                  className={`w-full border rounded-lg px-3 py-2.5 pr-10 text-sm font-sans focus:outline-none transition-colors ${
                    errors.confirmPassword
                      ? "border-red-400 focus:border-red-500"
                      : "border-gray-200 focus:border-brand-orange"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  aria-label={showConfirm ? "Masquer la confirmation" : "Afficher la confirmation"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-xs text-red-500 font-sans">
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            {/* API error */}
            {apiError && (
              <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2.5">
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
              <UserPlus size={16} />
              Créer mon compte
            </Button>
          </form>

          {/* Cash reminder */}
          <div className="bg-[#E8F5E9] rounded-lg px-3 py-2.5 text-center">
            <p className="text-xs text-[#1B5E20] font-semibold font-sans">
              Paiement Cash a la Livraison uniquement — aucune carte requise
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
      </div>
    </div>
  );
}

export default function InscriptionPage() {
  return (
    <Suspense fallback={null}>
      <InscriptionForm />
    </Suspense>
  );
}
