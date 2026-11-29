"use client";

import { useState } from "react";
import { HiEnvelope, HiCheckCircle, HiXCircle } from "react-icons/hi2";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";

export default function NewsletterForm() {
  const [email, setEmail]   = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;

    setStatus("loading");
    try {
      const res = await fetch(`${API}/newsletter/subscribe`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ email: trimmed }),
      });
      const json = await res.json();
      if (res.ok) {
        setStatus("success");
        setMessage(json.message ?? "Inscription réussie !");
        setEmail("");
      } else {
        setStatus("error");
        setMessage(json.error ?? "Une erreur est survenue.");
      }
    } catch {
      setStatus("error");
      setMessage("Impossible de se connecter au serveur.");
    }
  };

  return (
    <section className="relative bg-brand-navy rounded-2xl overflow-hidden py-12 px-6 md:px-12 my-4">
      {/* Décorations cercles */}
      <div aria-hidden="true" className="pointer-events-none select-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-white/5" />
        <div className="absolute -bottom-12 -left-12 w-48 h-48 rounded-full bg-white/5" />
        <div className="absolute top-1/2 right-1/4 w-32 h-32 rounded-full bg-brand-orange/10" />
      </div>

      <div className="max-w-2xl mx-auto text-center relative z-10">
        <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/10 mb-5">
          <HiEnvelope size={24} className="text-white" />
        </span>

        <h2 className="font-display text-2xl md:text-3xl font-extrabold text-white mb-2">
          Les meilleures offres, en avant-première
        </h2>
        <p className="text-white/60 font-sans text-sm md:text-base mb-8">
          Inscrivez-vous et recevez nos promotions, ventes flash et nouveautés directement dans votre boîte mail.
        </p>

        {status === "success" ? (
          <div className="flex items-center justify-center gap-3 bg-green-500/20 border border-green-400/30 rounded-2xl px-6 py-4">
            <HiCheckCircle size={24} className="text-green-400 flex-shrink-0" />
            <p className="font-sans text-green-300 font-semibold">{message}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 max-w-lg mx-auto">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <HiEnvelope size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setStatus("idle"); }}
                  placeholder="Votre adresse email"
                  required
                  className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-white border border-transparent text-gray-800 placeholder-gray-400 font-sans text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange transition-all"
                />
              </div>
              <button
                type="submit"
                disabled={status === "loading"}
                className="px-6 py-3.5 bg-brand-orange hover:bg-amber-600 disabled:opacity-60 text-white font-bold font-sans text-sm rounded-xl transition-colors flex-shrink-0"
              >
                {status === "loading" ? "Inscription..." : "S'inscrire"}
              </button>
            </div>

            <label className="flex items-start gap-3 cursor-pointer text-left">
              <input
                type="checkbox"
                required
                className="mt-0.5 w-4 h-4 flex-shrink-0 accent-brand-orange cursor-pointer"
              />
              <span className="text-xs text-white/50 font-sans leading-relaxed">
                J'accepte la{" "}
                <a href="/confidentialite" className="underline hover:text-white transition-colors">
                  Politique de confidentialité
                </a>{" "}
                du Super Prix et je comprends que je peux me désabonner à tout moment.
              </span>
            </label>
          </form>
        )}

        {status === "error" && (
          <div className="flex items-center justify-center gap-2 mt-3">
            <HiXCircle size={16} className="text-red-400 flex-shrink-0" />
            <p className="text-red-400 text-sm font-sans">{message}</p>
          </div>
        )}
      </div>
    </section>
  );
}
