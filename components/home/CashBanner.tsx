import Link from "next/link";
import { HiBanknotes, HiTruck, HiArrowPath, HiShieldCheck, HiArrowRight } from "react-icons/hi2";

const TRUST_ITEMS = [
  { icon: HiBanknotes, label: "Cash à la livraison",  sub: "Payez le livreur en main propre" },
  { icon: HiTruck,     label: "Livraison 24–48h",      sub: "Abidjan et environs" },
  { icon: HiArrowPath, label: "Retour gratuit",         sub: "Sous 7 jours sans question" },
  { icon: HiShieldCheck, label: "Vendeurs vérifiés",   sub: "Chaque boutique est validée" },
];

const CASH_CHIPS = [
  { icon: "🔒", label: "Zéro risque de fraude" },
  { icon: "📦", label: "Inspectez avant de payer" },
  { icon: "✅", label: "Montant exact garanti" },
];

export default function CashBanner() {
  return (
    <section className="space-y-4">

      {/* Full-bleed cash hero */}
      <div className="bg-brand-cash rounded-3xl overflow-hidden relative">
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "radial-gradient(circle at 15% 50%, white 0%, transparent 55%), radial-gradient(circle at 85% 50%, white 0%, transparent 55%)",
          }}
        />
        <div className="relative z-10 px-8 md:px-14 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="max-w-lg">
            <p className="text-white/55 text-[11px] font-bold uppercase tracking-widest mb-2 font-sans">
              Paiement Le Super Prix
            </p>
            <h2 className="font-display font-black text-2xl md:text-3xl text-white leading-tight mb-3">
              💵 Payez cash,{" "}
              <br className="hidden md:block" />
              à la livraison
            </h2>
            <p className="text-white/70 font-sans text-sm leading-relaxed mb-5">
              Aucune avance, aucun prépaiement. Le livreur passe chez vous, vous inspectez
              votre commande, et vous payez le montant exact en espèces.
            </p>
            <Link
              href="/recherche"
              className="inline-flex items-center gap-2.5 self-start bg-white text-brand-cash font-bold font-sans px-6 py-3 rounded-full transition-all hover:bg-green-50 hover:scale-[1.03] active:scale-95 shadow-md hover:shadow-lg text-sm"
            >
              Commencer mes achats
              <HiArrowRight size={15} />
            </Link>
          </div>
          <div className="flex flex-row md:flex-col gap-2 flex-shrink-0 flex-wrap">
            {CASH_CHIPS.map((item) => (
              <div key={item.label} className="flex items-center gap-2.5 bg-white/10 hover:bg-white/15 rounded-xl px-4 py-2.5 transition-colors">
                <span className="text-lg">{item.icon}</span>
                <span className="text-white text-xs font-semibold font-sans whitespace-nowrap">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Trust bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {TRUST_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm px-5 py-4 flex items-center gap-3 hover:shadow-md transition-shadow"
            >
              <span className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-brand-navy/8 text-brand-navy">
                <Icon size={20} />
              </span>
              <div className="min-w-0">
                <p className="font-display font-bold text-sm text-gray-900 leading-snug">{item.label}</p>
                <p className="text-xs text-gray-400 font-sans leading-relaxed mt-0.5 hidden sm:block">{item.sub}</p>
              </div>
            </div>
          );
        })}
      </div>

    </section>
  );
}
