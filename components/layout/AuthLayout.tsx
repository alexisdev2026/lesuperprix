import Link from "next/link";
import type { ReactNode } from "react";

const FEATURES = [
  { emoji: "💵", label: "Paiement cash à la livraison" },
  { emoji: "🚀", label: "Livraison rapide à Abidjan" },
  { emoji: "✅", label: "Produits vérifiés et garantis" },
  { emoji: "🎧", label: "Service client 7j/7" },
];

const STATS = [
  { value: "Cash",   label: "À la livraison" },
  { value: "24h",    label: "Livraison" },
  { value: "7j/7",   label: "Service client" },
];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex">

      {/* ── Left brand panel ── */}
      <div className="hidden lg:flex lg:w-[44%] xl:w-[42%] flex-col justify-between bg-brand-navy relative overflow-hidden p-10 xl:p-14">

        {/* Decorative background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-brand-orange/25 blur-[80px]" />
          <div className="absolute top-1/2 right-0 translate-x-1/3 w-72 h-72 rounded-full bg-brand-orange/15 blur-[60px]" />
          <div className="absolute -bottom-32 left-16 w-96 h-96 rounded-full bg-white/[0.03] blur-[80px]" />
          <svg className="absolute inset-0 w-full h-full opacity-[0.05]" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="auth-dots" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1.5" fill="white" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#auth-dots)" />
          </svg>
        </div>

        {/* Top content */}
        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-3 mb-12">
            <svg width="40" height="40" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="18" cy="18" r="18" fill="#F15A24" />
              <path d="M12 16C12 10.5 14.5 8 18 8C21.5 8 24 10.5 24 16" stroke="white" strokeWidth="2.2" strokeLinecap="round" fill="none" />
              <rect x="10" y="16" width="16" height="11.5" rx="2.5" fill="white" />
            </svg>
            <span className="font-display text-2xl font-extrabold text-white leading-none">
              Le Super<span className="text-brand-orange"> Prix.</span>
            </span>
          </Link>

          <h2 className="font-display text-3xl xl:text-[2.6rem] font-extrabold text-white leading-tight mb-4">
            Votre marché<br />
            <span className="text-brand-orange">en ligne</span><br />
            en Côte d'Ivoire
          </h2>
          <p className="text-white/55 font-sans text-sm leading-relaxed mb-10">
            Des milliers de produits livrés à votre porte.<br />
            Payez cash à la livraison — aucune carte requise.
          </p>

          <div className="space-y-3.5">
            {FEATURES.map((item) => (
              <div key={item.label} className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-base flex-shrink-0">
                  {item.emoji}
                </span>
                <span className="text-white/75 font-sans text-sm">{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom stats */}
        <div className="relative z-10 pt-8 border-t border-white/10">
          <div className="flex gap-8">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <p className="font-display text-xl font-extrabold text-white">{stat.value}</p>
                <p className="text-white/40 text-[11px] font-sans uppercase tracking-wider mt-0.5">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right form panel ── */}
      <div className="flex-1 flex flex-col items-center justify-center bg-gray-100 px-6 py-12">
        {/* Mobile logo */}
        <Link href="/" className="lg:hidden flex items-center gap-2.5 mb-8">
          <svg width="34" height="34" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="18" cy="18" r="18" fill="#F15A24" />
            <path d="M12 16C12 10.5 14.5 8 18 8C21.5 8 24 10.5 24 16" stroke="white" strokeWidth="2.2" strokeLinecap="round" fill="none" />
            <rect x="10" y="16" width="16" height="11.5" rx="2.5" fill="white" />
          </svg>
          <span className="font-display text-xl font-extrabold text-brand-navy leading-none">
            Le Super<span className="text-brand-orange"> Prix.</span>
          </span>
        </Link>

        <div className="w-full max-w-[420px]">
          {children}
          <p className="mt-5 text-center">
            <Link href="/" className="text-xs font-sans text-gray-400 hover:text-brand-navy transition-colors inline-flex items-center gap-1">
              ← Retour à l&apos;accueil
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
