"use client";

import { useGoogleLogin } from "@react-oauth/google";
import { useState } from "react";
import { useAuthStore } from "@/store/auth";
import { authApi } from "@/lib/api";
import { User } from "@/types";

interface Props {
  label?: string;
  redirectTo?: string;
}

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#4285F4" d="M44.5 20H24v8.5h11.8C34.7 33.9 29.9 37 24 37c-7.2 0-13-5.8-13-13s5.8-13 13-13c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 5.1 29.6 3 24 3 12.4 3 3 12.4 3 24s9.4 21 21 21c10.5 0 20-7.6 20-21 0-1.4-.1-2.7-.5-4z"/>
      <path fill="#34A853" d="M6.3 14.7l7 5.1C15 16.2 19.1 13 24 13c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 5.1 29.6 3 24 3c-7.7 0-14.3 4.6-17.7 11.7z"/>
      <path fill="#FBBC05" d="M24 45c5.8 0 10.7-1.9 14.3-5.2l-6.6-5.4C29.8 36.1 27 37 24 37c-5.8 0-10.7-3.9-12.5-9.2l-7 5.4C8 39.9 15.4 45 24 45z"/>
      <path fill="#EA4335" d="M44.5 20H24v8.5h11.8c-.8 2.9-2.7 5.4-5.3 7.1l6.6 5.4C41.5 37.4 45 31.3 45 24c0-1.4-.2-2.7-.5-4z"/>
    </svg>
  );
}

// Composant interne — utilise le hook, doit être dans GoogleOAuthProvider
function GoogleAuthButtonInner({ label, redirectTo }: { label: string; redirectTo: string }) {
  const setUser = useAuthStore((s) => s.setUser);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const login = useGoogleLogin({
    flow: "implicit",
    onSuccess: async (tokenResponse) => {
      setLoading(true);
      setError("");
      try {
        const data = await authApi.loginWithGoogle(tokenResponse.access_token);
        setUser(data.user as User, data.accessToken, data.refreshToken);
        window.location.href = redirectTo;
      } catch {
        setError("Connexion Google échouée. Réessayez.");
      } finally {
        setLoading(false);
      }
    },
    onError: () => setError("Connexion Google annulée ou refusée."),
  });

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => login()}
        disabled={loading}
        className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 active:bg-gray-100 transition-colors text-sm font-medium font-sans text-gray-700 disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
      >
        {loading ? (
          <span className="w-5 h-5 border-2 border-gray-300 border-t-brand-orange rounded-full animate-spin" />
        ) : (
          <GoogleIcon />
        )}
        {loading ? "Connexion…" : label}
      </button>
      {error && <p className="text-xs text-red-500 text-center font-sans">{error}</p>}
    </div>
  );
}

// Composant public — ne rend rien si NEXT_PUBLIC_GOOGLE_CLIENT_ID absent
export default function GoogleAuthButton({ label = "Continuer avec Google", redirectTo = "/compte" }: Props) {
  if (!CLIENT_ID) return null;
  return <GoogleAuthButtonInner label={label} redirectTo={redirectTo} />;
}
