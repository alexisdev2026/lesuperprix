import { Banknote } from "lucide-react";

export default function CashBanner() {
  return (
    <div className="bg-brand-cash text-white rounded-xl px-6 py-5 flex items-center justify-center gap-4">
      <Banknote size={32} className="flex-shrink-0" aria-hidden="true" />
      <div className="text-center md:text-left">
        <p className="font-display font-extrabold text-lg md:text-xl">
          💵 Cash à la livraison — Commandez maintenant
        </p>
        <p className="text-sm text-green-100 font-sans mt-0.5">
          Payez quand le livreur arrive. Préparez le montant exact.
        </p>
      </div>
    </div>
  );
}
