import Link from "next/link";
import { Store, Truck, Banknote, ShieldCheck, MapPin, Code, Users, Package, Star, ArrowRight } from "@/lib/icons";

export const metadata = {
  title: "À propos — Le Super Prix",
  description: "Le Super Prix, la marketplace e-commerce ivoirienne. Paiement cash à la livraison, livraison partout à Abidjan.",
};

const STATS = [
  { value: "10 000+", label: "Clients satisfaits" },
  { value: "500+",    label: "Vendeurs actifs" },
  { value: "14",      label: "Communes desservies" },
  { value: "24–48h",  label: "Délai de livraison" },
];

const VALUES = [
  {
    icon:  Banknote,
    title: "Cash à la livraison",
    description: "Zéro paiement en ligne. Vous payez le livreur en main propre au moment de la réception.",
    color: "bg-green-50 text-green-600",
    border: "border-green-100",
  },
  {
    icon:  Truck,
    title: "Livraison à Abidjan",
    description: "Toutes les communes d'Abidjan couvertes. Extension progressive vers l'intérieur du pays.",
    color: "bg-blue-50 text-blue-600",
    border: "border-blue-100",
  },
  {
    icon:  ShieldCheck,
    title: "Achats sécurisés",
    description: "Produits et vendeurs vérifiés avant publication. Retour gratuit sous 7 jours garanti.",
    color: "bg-brand-orange/10 text-brand-orange",
    border: "border-brand-orange/20",
  },
  {
    icon:  Store,
    title: "Vendeurs locaux",
    description: "Boutiques ivoiriennes sélectionnées et validées. Achetez local, faites vivre l'économie locale.",
    color: "bg-purple-50 text-purple-600",
    border: "border-purple-100",
  },
  {
    icon:  MapPin,
    title: "Ancré à Abidjan",
    description: "Né à Abidjan, pensé pour le marché ivoirien. Prix en FCFA, vendeurs locaux, livraison locale.",
    color: "bg-emerald-50 text-emerald-600",
    border: "border-emerald-100",
  },
  {
    icon:  Code,
    title: "Projet indépendant",
    description: "Développé par un développeur ivoirien. Chaque retour utilisateur compte et améliore la plateforme.",
    color: "bg-gray-100 text-gray-600",
    border: "border-gray-200",
  },
];

const STEPS = [
  { emoji: "💡", year: "2024", title: "L'idée", text: "Frustration face à l'impossibilité de commander en ligne sans carte bancaire." },
  { emoji: "🔨", year: "2025", title: "Le développement", text: "Développement du frontend, du backend et de l'application mobile." },
  { emoji: "🚀", year: "2026", title: "Le lancement", text: "Lancement officiel à Abidjan avec les premiers vendeurs partenaires." },
  { emoji: "🌍", year: "Demain", title: "L'expansion", text: "Extension vers Bouaké, Yamoussoukro et les villes secondaires de CI." },
];

export default function AProposPage() {
  return (
    <div className="min-h-screen bg-[#F7F7F5]">
      {/* Hero */}
      <div className="bg-brand-navy text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: "radial-gradient(circle at 20% 50%, #F15A24 0%, transparent 60%), radial-gradient(circle at 80% 20%, #1A4A1A 0%, transparent 50%)" }}
        />
        <div className="relative max-w-4xl mx-auto px-4 py-16 text-center">
          <span className="inline-block bg-brand-orange text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-widest mb-5 font-sans">
            Le projet
          </span>
          <h1 className="font-display text-3xl md:text-5xl font-extrabold leading-tight mb-5">
            Le commerce en ligne<br />
            <span className="text-brand-orange">simplifié pour l'Afrique</span>
          </h1>
          <p className="text-white/60 text-sm md:text-lg max-w-2xl mx-auto font-sans leading-relaxed">
            Le Super Prix est la marketplace ivoirienne qui permet d'acheter en ligne
            et de payer cash à la livraison — sans compte bancaire, sans carte, sans stress.
          </p>
        </div>
      </div>

      {/* Stats bar */}
      <div className="bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-4xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-gray-100">
            {STATS.map((s) => (
              <div key={s.label} className="py-6 text-center px-4">
                <p className="font-display text-2xl md:text-3xl font-extrabold text-brand-orange">{s.value}</p>
                <p className="text-xs text-gray-500 font-sans mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12 space-y-14">

        {/* Mission */}
        <section>
          <div className="bg-brand-navy rounded-3xl p-7 md:p-10 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-brand-orange/5 -translate-y-1/2 translate-x-1/2" />
            <div className="relative">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-0.5 bg-brand-orange" />
                <span className="text-brand-orange text-xs font-bold uppercase tracking-widest font-sans">Notre mission</span>
              </div>
              <h2 className="font-display text-xl md:text-2xl font-extrabold mb-4 leading-snug">
                Rendre le e-commerce accessible<br className="hidden md:block" /> à chaque Ivoirien
              </h2>
              <p className="text-white/70 leading-relaxed text-sm md:text-base font-sans max-w-2xl">
                En supprimant la barrière du paiement en ligne, nous permettons à chacun —
                à Abobo comme à Cocody, à Yopougon comme à Marcory — de profiter du e-commerce :
                choix plus large, meilleurs prix, livraison à domicile.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <div className="inline-flex items-center gap-2 bg-green-500/20 text-green-300 text-xs font-semibold px-3 py-1.5 rounded-full font-sans">
                  <Banknote size={14} />
                  Paiement cash uniquement
                </div>
                <div className="inline-flex items-center gap-2 bg-blue-500/20 text-blue-300 text-xs font-semibold px-3 py-1.5 rounded-full font-sans">
                  <Truck size={14} />
                  Livraison 24–48h
                </div>
                <div className="inline-flex items-center gap-2 bg-white/10 text-white/70 text-xs font-semibold px-3 py-1.5 rounded-full font-sans">
                  <MapPin size={14} />
                  Abidjan & CI
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Différenciateurs */}
        <section>
          <div className="text-center mb-8">
            <span className="text-xs font-bold text-brand-orange uppercase tracking-widest font-sans">— Nos engagements</span>
            <h2 className="font-display text-2xl md:text-3xl font-extrabold text-gray-900 mt-2">
              Ce qui nous différencie
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {VALUES.map((v) => (
              <div
                key={v.title}
                className={`bg-white border ${v.border} rounded-2xl p-5 hover:shadow-md transition-all hover:-translate-y-0.5 duration-200`}
              >
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-4 ${v.color}`}>
                  <v.icon size={22} />
                </div>
                <h3 className="font-display font-bold text-gray-900 mb-1.5">{v.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed font-sans">{v.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Timeline */}
        <section>
          <div className="text-center mb-8">
            <span className="text-xs font-bold text-brand-orange uppercase tracking-widest font-sans">— Notre histoire</span>
            <h2 className="font-display text-2xl md:text-3xl font-extrabold text-gray-900 mt-2">
              La naissance d'un projet
            </h2>
          </div>
          <div className="relative">
            <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gradient-to-b from-brand-orange via-brand-navy to-gray-200 hidden sm:block" />
            <div className="space-y-4">
              {STEPS.map((s, i) => (
                <div key={i} className="flex gap-5 items-start">
                  <div className="relative flex-shrink-0">
                    <div className="w-12 h-12 rounded-2xl bg-white border-2 border-gray-100 flex items-center justify-center text-xl shadow-sm z-10 relative">
                      {s.emoji}
                    </div>
                  </div>
                  <div className="bg-white border border-gray-100 rounded-2xl p-4 flex-1 hover:shadow-sm transition-shadow">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold text-brand-orange font-sans">{s.year}</span>
                      <h3 className="font-display font-bold text-gray-900">{s.title}</h3>
                    </div>
                    <p className="text-sm text-gray-500 font-sans">{s.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Équipe / solo */}
        <section className="bg-white border border-gray-100 rounded-3xl p-7 md:p-10 text-center">
          <div className="w-16 h-16 rounded-2xl bg-brand-orange/10 flex items-center justify-center mx-auto mb-4">
            <Users size={28} className="text-brand-orange" />
          </div>
          <h2 className="font-display text-xl font-extrabold text-gray-900 mb-2">Un projet ivoirien indépendant</h2>
          <p className="text-sm text-gray-500 max-w-xl mx-auto leading-relaxed font-sans mb-6">
            Le Super Prix est développé de A à Z par un développeur ivoirien.
            Chaque achat, chaque retour et chaque suggestion contribue directement
            à améliorer la plateforme pour toute la communauté.
          </p>
          <div className="flex items-center justify-center gap-6 flex-wrap text-sm text-gray-400 font-sans">
            <div className="flex items-center gap-1.5">
              <Package size={15} className="text-brand-orange" />
              <span>Stack moderne</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Star size={15} className="text-brand-orange" />
              <span>UX pensée pour CI</span>
            </div>
            <div className="flex items-center gap-1.5">
              <ShieldCheck size={15} className="text-brand-orange" />
              <span>Données sécurisées</span>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-brand-orange rounded-3xl p-7 text-white relative overflow-hidden">
            <div className="absolute bottom-0 right-0 w-32 h-32 rounded-full bg-white/5 translate-x-1/3 translate-y-1/3" />
            <Store size={28} className="mb-3" />
            <h3 className="font-display font-bold text-lg mb-1">Vendez sur Le Super Prix</h3>
            <p className="text-white/70 text-sm mb-5 font-sans">
              Créez votre boutique et accédez à des milliers d'acheteurs à Abidjan.
            </p>
            <Link
              href="/vendeur/inscription"
              className="inline-flex items-center gap-2 bg-white text-brand-orange text-sm font-bold px-5 py-2.5 rounded-full hover:bg-gray-50 transition-colors"
            >
              Devenir vendeur
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="bg-brand-navy rounded-3xl p-7 text-white relative overflow-hidden">
            <div className="absolute bottom-0 right-0 w-32 h-32 rounded-full bg-white/5 translate-x-1/3 translate-y-1/3" />
            <Code size={28} className="mb-3 text-white/60" />
            <h3 className="font-display font-bold text-lg mb-1">Une suggestion ?</h3>
            <p className="text-white/60 text-sm mb-5 font-sans">
              Je lis chaque message et j'améliore la plateforme en continu.
            </p>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white text-sm font-bold px-5 py-2.5 rounded-full border border-white/20 transition-colors"
            >
              Écrire un message
              <ArrowRight size={14} />
            </Link>
          </div>
        </section>

      </div>
    </div>
  );
}
