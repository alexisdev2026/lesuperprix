import Link from "next/link";

export default function PaymentBanner() {
  return (
    <div className="bg-gradient-to-r from-brand-navy to-brand-orange rounded-xl p-6 text-white flex flex-col sm:flex-row items-center justify-between gap-4">
      <div>
        <p className="font-display text-lg font-extrabold">
          Paiement uniquement Cash a la Livraison
        </p>
        <p className="text-sm text-white/80 font-sans mt-1">
          Le livreur encaisse le montant exact lors de la remise de votre colis.
        </p>
      </div>
      <Link
        href="/aide"
        className="flex-shrink-0 bg-white text-brand-orange font-bold px-5 py-2 rounded-full text-sm hover:bg-orange-50 transition-colors"
      >
        En savoir plus
      </Link>
    </div>
  );
}
