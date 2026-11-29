"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CheckCircle, Copy, Check, Truck, MessageSquare } from "@/lib/icons";
import { formatFCFA } from "@/lib/utils";
import Button from "@/components/ui/Button";

interface ConfirmedOrder {
  id: string;
  total: number;
  status: string;
}

export default function ConfirmationPage() {
  const router = useRouter();
  const [order, setOrder] = useState<ConfirmedOrder | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const saved = sessionStorage.getItem("checkout-order");
    if (!saved) {
      router.push("/");
      return;
    }
    setOrder(JSON.parse(saved));
    sessionStorage.removeItem("checkout-order");
  }, [router]);

  if (!order) return null;

  const orderId = `#OFO-${order.id.slice(0, 8).toUpperCase()}`;
  const total = order.total;

  const handleCopy = () => {
    navigator.clipboard.writeText(orderId).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-12 flex flex-col items-center gap-6">
      {/* Success icon */}
      <div className="w-20 h-20 rounded-full bg-[#E8F5E9] flex items-center justify-center">
        <CheckCircle size={48} className="text-brand-cash" />
      </div>

      {/* Title */}
      <div className="text-center space-y-1">
        <h1 className="font-display text-2xl md:text-3xl font-extrabold text-gray-900">
          Commande confirmée !
        </h1>
        <p className="text-gray-500 font-sans text-sm">
          Merci pour votre commande sur Le Super Prix
        </p>
      </div>

      {/* Order number */}
      <div className="bg-gray-50 border border-gray-200 rounded-xl px-6 py-4 flex flex-col items-center gap-2 w-full">
        <p className="text-xs text-gray-400 font-sans uppercase tracking-wider">
          Numéro de commande
        </p>
        <div className="flex items-center gap-2">
          <span className="font-display font-extrabold text-2xl text-brand-navy">
            {orderId}
          </span>
          <button
            onClick={handleCopy}
            aria-label="Copier le numéro de commande"
            className="text-gray-400 hover:text-brand-navy transition-colors"
          >
            {copied ? (
              <Check size={16} className="text-brand-cash" />
            ) : (
              <Copy size={16} />
            )}
          </button>
        </div>
        {copied && (
          <p className="text-xs text-brand-cash font-sans">Copié !</p>
        )}
      </div>

      {/* Cash instruction */}
      <div className="bg-brand-cash rounded-2xl p-5 text-white w-full space-y-3">
        <div className="flex items-center gap-2">
          <span className="text-2xl">💵</span>
          <h2 className="font-display font-bold text-lg">
            Préparez votre paiement
          </h2>
        </div>
        {total > 0 ? (
          <p className="text-sm font-sans text-green-100 leading-relaxed">
            Votre livreur arrivera dans 24-48h. Préparez{" "}
            <span className="font-extrabold text-white text-lg">
              {formatFCFA(total)}
            </span>{" "}
            exactement en espèces.
          </p>
        ) : (
          <p className="text-sm font-sans text-green-100 leading-relaxed">
            Votre livreur arrivera dans 24-48h. Préparez le montant exact en espèces.
          </p>
        )}
        <div className="bg-white/10 rounded-xl p-3">
          <p className="text-xs text-green-200 text-center">
            Le livreur ne rend pas la monnaie — montant exact requis
          </p>
        </div>
      </div>

      {/* Delivery info */}
      <div className="bg-white border border-gray-100 rounded-xl p-4 w-full space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-brand-navy/10 flex items-center justify-center flex-shrink-0">
            <Truck size={18} className="text-brand-navy" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-800 font-sans">
              Délai de livraison estimé
            </p>
            <p className="text-xs text-gray-500 font-sans">24-48h à Abidjan</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0">
            <MessageSquare size={18} className="text-blue-500" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-800 font-sans">
              SMS de confirmation
            </p>
            <p className="text-xs text-gray-500 font-sans">
              Un SMS vous a été envoyé avec les détails de votre commande
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-3 w-full">
        <Link href="/compte/commandes" className="block">
          <Button variant="primary" size="lg" className="w-full">
            Suivre ma commande
          </Button>
        </Link>
        <Link href="/" className="block">
          <Button variant="outline" size="lg" className="w-full">
            Continuer mes achats
          </Button>
        </Link>
      </div>
    </div>
  );
}

