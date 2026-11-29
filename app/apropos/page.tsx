import Link from "next/link";
import { Store, Truck, Banknote, ShieldCheck, MapPin, Code } from "@/lib/icons";

export const metadata = {
  title: "À propos — Le Super Prix",
  description: "Le Super Prix, la marketplace e-commerce ivoirienne. Paiement cash à la livraison, livraison partout à Abidjan.",
};

const VALUES = [
  {
    icon:  Banknote,
    title: "Cash à la livraison",
    description: "Aucun paiement en ligne requis. Vous payez le livreur en main propre au moment où vous recevez votre commande.",
    color: "bg-green-50 text-green-600",
  },
  {
    icon:  Truck,
    title: "Livraison à Abidjan",
    description: "Livraison dans toutes les communes d'Abidjan. Extension progressive vers d'autres villes de Côte d'Ivoire.",
    color: "bg-blue-50 text-blue-600",
  },
  {
    icon:  ShieldCheck,
    title: "Achats vérifiés",
    description: "Produits et vendeurs vérifiés avant publication. Retour possible sous 7 jours si le produit ne correspond pas.",
    color: "bg-brand-orange/10 text-brand-orange",
  },
  {
    icon:  Store,
    title: "Vendeurs locaux",
    description: "Vendeurs ivoiriens sélectionnés. Chaque boutique est validée avant d'être visible sur la plateforme.",
    color: "bg-purple-50 text-purple-600",
  },
  {
    icon:  MapPin,
    title: "Ancré à Abidjan",
    description: "Projet né à Abidjan, pensé pour le marché ivoirien. Prix en FCFA, vendeurs locaux, livraison locale.",
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    icon:  Code,
    title: "Projet indépendant",
    description: "Développé et maintenu par un seul développeur. Chaque retour utilisateur compte et aide à améliorer la plateforme.",
    color: "bg-gray-100 text-gray-600",
  },
];

export default function AProposPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-10">

      {/* Hero */}
      <div className="text-center mb-12">
        <span className="inline-block bg-brand-orange/10 text-brand-orange text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide mb-4">
          Le projet
        </span>
        <h1 className="font-display text-2xl md:text-4xl font-extrabold text-gray-900 mb-4 leading-tight">
          Le commerce en ligne<br className="hidden sm:block" /> simplifié pour Abidjan
        </h1>
        <p className="text-gray-500 text-sm md:text-base max-w-2xl mx-auto">
          Le Super Prix est une marketplace ivoirienne qui permet d&apos;acheter en ligne
          et de payer en espèces à la livraison — sans compte bancaire, sans carte, sans stress.
        </p>
      </div>

      {/* Mission */}
      <div className="bg-brand-navy rounded-2xl p-6 md:p-8 text-white mb-14">
        <h2 className="font-display text-xl font-bold mb-3">La mission</h2>
        <p className="text-gray-200 leading-relaxed">
          Rendre le commerce en ligne accessible à tous les Ivoiriens, qu&apos;ils aient ou non
          un compte bancaire. En supprimant la barrière du paiement en ligne, l&apos;objectif est
          de permettre à chacun — à Abobo comme à Cocody, à Yopougon comme à Marcory —
          de profiter des avantages du e-commerce : choix plus large, meilleurs prix, livraison à domicile.
        </p>
        <div className="mt-4 inline-flex items-center gap-2 bg-green-500/20 text-green-300 text-sm font-semibold px-4 py-2 rounded-full">
          <Banknote size={16} />
          Paiement cash à la livraison uniquement
        </div>
      </div>

      {/* Valeurs */}
      <div className="mb-14">
        <h2 className="font-display text-2xl font-bold text-gray-900 mb-6 text-center">
          Ce qui nous différencie
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {VALUES.map((v) => (
            <div
              key={v.title}
              className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${v.color}`}>
                <v.icon size={20} />
              </div>
              <h3 className="font-display font-bold text-gray-900 mb-1">{v.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{v.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-brand-orange/5 border border-brand-orange/20 rounded-2xl p-6 text-center">
          <Store size={28} className="text-brand-orange mx-auto mb-2" />
          <h3 className="font-display font-bold text-gray-900 mb-1">Vendez sur Le Super Prix</h3>
          <p className="text-sm text-gray-500 mb-4">
            Créez votre boutique et accédez à des acheteurs à Abidjan.
          </p>
          <Link
            href="/vendeur/inscription"
            className="inline-block bg-brand-orange text-white text-sm font-bold px-5 py-2.5 rounded-full hover:bg-brand-orange/90 transition-colors"
          >
            Devenir vendeur
          </Link>
        </div>

        <div className="bg-gray-50 border border-gray-100 rounded-2xl p-6 text-center">
          <Code size={28} className="text-gray-600 mx-auto mb-2" />
          <h3 className="font-display font-bold text-gray-900 mb-1">Une suggestion ?</h3>
          <p className="text-sm text-gray-500 mb-4">
            Je lis chaque message et j&apos;améliore la plateforme en continu.
          </p>
          <Link
            href="/contact"
            className="inline-block bg-gray-900 text-white text-sm font-bold px-5 py-2.5 rounded-full hover:bg-gray-700 transition-colors"
          >
            Écrire un message
          </Link>
        </div>
      </div>
    </div>
  );
}
