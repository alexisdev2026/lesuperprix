"use client";

import { useState } from "react";
import { ChevronDown } from "@/lib/icons";

interface FaqItem { q: string; a: string; }
interface FaqSection { title: string; items: FaqItem[]; }

const FAQ: FaqSection[] = [
  {
    title: "Livraison",
    items: [
      { q: "Quels sont les délais de livraison ?", a: "2 à 3 jours ouvrés à Abidjan selon votre commune. La livraison express (le jour même) est disponible si la commande est passée avant 14h." },
      { q: "Quelles zones livrez-vous ?", a: "Nous livrons uniquement à Abidjan pour le moment : Abobo, Adjamé, Attécoubé, Cocody, Koumassi, Marcory, Plateau, Port-Bouët, Treichville, Yopougon. Extension vers d'autres villes prévue prochainement." },
      { q: "Comment suivre ma commande ?", a: "Connectez-vous à votre compte, rubrique « Mes commandes ». Vous y trouverez le statut en temps réel." },
    ],
  },
  {
    title: "Paiement",
    items: [
      { q: "Comment se passe le paiement ?", a: "Vous payez en espèces directement au livreur à la réception de votre colis. Préparez le montant exact." },
      { q: "Le livreur rend-il la monnaie ?", a: "Pour faciliter la livraison et éviter tout désagrément, nous vous recommandons de préparer le montant exact indiqué dans votre commande." },
      { q: "Puis-je payer par Mobile Money ?", a: "Non. Le Super Prix fonctionne uniquement en paiement cash à la livraison. Aucun autre mode de paiement n'est accepté." },
    ],
  },
  {
    title: "Commandes",
    items: [
      { q: "Comment annuler une commande ?", a: "Vous pouvez annuler dans les 2 heures suivant la commande en contactant notre support via le formulaire ci-dessous." },
      { q: "Puis-je modifier ma commande ?", a: "Oui, tant qu'elle n'est pas passée au statut « En préparation ». Contactez-nous rapidement." },
      { q: "Que faire si mon colis est endommagé ?", a: "Refusez le colis à la livraison et contactez notre support immédiatement. Un retour et remplacement sera organisé." },
    ],
  },
  {
    title: "Retours",
    items: [
      { q: "Quel est le délai de retour ?", a: "7 jours à compter de la date de livraison pour les articles non conformes ou défectueux." },
      { q: "Comment demander un retour ?", a: "Via votre compte > Mes commandes > sélectionnez la commande > « Demander un retour »." },
    ],
  },
];

export default function FaqAccordion() {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div className="space-y-8">
      {FAQ.map((section) => (
        <div key={section.title}>
          <h2 className="font-display text-lg font-bold text-brand-navy mb-3">{section.title}</h2>
          <div className="space-y-2">
            {section.items.map((item) => {
              const id = `${section.title}-${item.q}`;
              const isOpen = open === id;
              return (
                <div key={id} className="border border-gray-200 rounded-xl overflow-hidden">
                  <button
                    onClick={() => setOpen(isOpen ? null : id)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between px-4 py-3 text-left text-sm font-medium text-gray-900 hover:bg-gray-50 transition-colors"
                  >
                    <span>{item.q}</span>
                    <ChevronDown className={`w-4 h-4 text-gray-400 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 text-sm text-gray-600 border-t border-gray-100 pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
