import Link from "next/link";
import { HiArrowRight } from "react-icons/hi2";

export default function PromoBanner() {
  return (
    <section
      className="relative rounded-3xl overflow-hidden text-white"
      style={{ minHeight: 220 }}
    >
      {/* Image de fond plein écran */}
      <img
        src="https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=1400&q=90"
        alt="Promo"
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* Dégradé sombre pour lisibilité */}
      <div
        className="absolute inset-0"
        style={{ background: "linear-gradient(90deg, rgba(13,26,46,0.92) 0%, rgba(13,26,46,0.70) 55%, rgba(13,26,46,0.30) 100%)" }}
      />

      {/* Contenu */}
      <div className="relative z-10 px-8 md:px-14 py-12 md:py-14 max-w-lg">

        <span className="inline-flex items-center gap-1.5 bg-brand-orange/20 text-brand-orange text-xs font-bold px-3 py-1.5 rounded-full mb-5 font-sans">
          <span className="w-1.5 h-1.5 rounded-full bg-brand-orange animate-pulse" />
          Offre spéciale
        </span>

        <h2 className="font-display font-extrabold text-3xl md:text-4xl text-white leading-tight mb-3">
          Jusqu'à{" "}
          <span className="text-brand-orange">-30%</span>
          <br />
          sur une sélection de produits
        </h2>

        <p className="text-white/60 font-sans text-sm leading-relaxed mb-7">
          Équipez-vous avec les meilleures marques et profitez de nos offres limitées. Payez cash à la livraison.
        </p>

        <Link
          href="/ventes-flash"
          className="inline-flex items-center gap-2 bg-brand-orange hover:bg-orange-500 text-white font-bold font-sans px-7 py-3.5 rounded-full transition-colors shadow-lg"
        >
          Voir l'offre
          <HiArrowRight size={16} />
        </Link>
      </div>
    </section>
  );
}
