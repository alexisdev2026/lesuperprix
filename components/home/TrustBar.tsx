import { HiShieldCheck, HiTruck, HiLockClosed, HiChatBubbleLeftRight } from "react-icons/hi2";
import type { IconType } from "react-icons";

const TRUST_ITEMS: { icon: IconType; label: string; sub: string }[] = [
  { icon: HiShieldCheck,         label: "Produits originaux",  sub: "Garantie constructeur" },
  { icon: HiTruck,               label: "Livraison rapide",    sub: "Partout à Abidjan"     },
  { icon: HiLockClosed,          label: "Paiement sécurisé",  sub: "100% fiable"            },
  { icon: HiChatBubbleLeftRight, label: "Support client",      sub: "Toujours à votre écoute" },
];

export default function TrustBar() {
  return (
    <div className="bg-white border border-gray-100 rounded-xl shadow-sm">
      <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-gray-100">
        {TRUST_ITEMS.map((item, i) => {
          const Icon = item.icon;
          return (
            <div key={i} className="flex items-center gap-3 px-4 sm:px-6 py-4 sm:py-5">
              <span className="w-10 h-10 rounded-xl bg-brand-navy/8 flex items-center justify-center flex-shrink-0">
                <Icon size={20} className="text-brand-navy" />
              </span>
              <div className="min-w-0">
                <p className="font-display font-bold text-sm text-gray-900 leading-tight">{item.label}</p>
                <p className="text-xs text-gray-400 font-sans leading-tight mt-0.5 hidden sm:block">{item.sub}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
