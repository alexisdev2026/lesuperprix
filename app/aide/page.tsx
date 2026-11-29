import Link from "next/link";
import { MessageCircle } from "@/lib/icons";
import FaqAccordion from "./FaqAccordion";

export const metadata = {
  title: "Aide & FAQ — Le Super Prix",
  description: "Trouvez les réponses à vos questions sur la livraison, le paiement cash et les retours.",
};

export default function AidePage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      {/* Hero */}
      <div className="text-center mb-10">
        <h1 className="font-display text-2xl md:text-3xl font-bold text-gray-900 mb-2">Centre d&apos;aide</h1>
        <p className="text-gray-500 text-sm md:text-base">Comment pouvons-nous vous aider ?</p>
      </div>

      {/* FAQ */}
      <section className="mb-10">
        <FaqAccordion />
      </section>

      {/* CTA contact */}
      <div className="bg-brand-orange/5 border border-brand-orange/20 rounded-2xl p-6 flex flex-col sm:flex-row items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-brand-orange/10 flex items-center justify-center flex-shrink-0">
          <MessageCircle size={22} className="text-brand-orange" />
        </div>
        <div className="text-center sm:text-left flex-1">
          <p className="font-display font-bold text-gray-900">Vous n&apos;avez pas trouvé votre réponse ?</p>
          <p className="text-sm text-gray-500">Écrivez-moi via le formulaire — je réponds sous 48h.</p>
        </div>
        <Link
          href="/contact"
          className="flex-shrink-0 bg-brand-orange text-white text-sm font-bold px-5 py-2.5 rounded-full hover:bg-brand-orange/90 transition-colors whitespace-nowrap"
        >
          Nous contacter
        </Link>
      </div>
    </div>
  );
}
