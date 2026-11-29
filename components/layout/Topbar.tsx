"use client";

import { useState, useEffect } from "react";
import { HiPhone } from "react-icons/hi2";
import { FaFacebook, FaXTwitter, FaInstagram, FaWhatsapp, FaYoutube } from "react-icons/fa6";

const SOCIAL = [
  { label: "Facebook",   href: "#", Icon: FaFacebook  },
  { label: "Twitter / X",href: "#", Icon: FaXTwitter  },
  { label: "Instagram",  href: "#", Icon: FaInstagram },
  { label: "WhatsApp",   href: "#", Icon: FaWhatsapp  },
  { label: "YouTube",    href: "#", Icon: FaYoutube   },
];

const FALLBACK_MESSAGES = [
  "Livraison express Abidjan 24h — Grand Bassam & environs 48h",
  "Commandez maintenant, payez quand le livreur arrive",
  "Retour gratuit sous 7 jours — sans condition",
  "+10 000 clients satisfaits en Côte d'Ivoire",
  "Inscrivez-vous et obtenez 10% sur votre première commande",
];

export default function Topbar() {
  const [messages, setMessages] = useState<string[]>(FALLBACK_MESSAGES);

  useEffect(() => {
    const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";
    fetch(`${API}/banners?type=TICKER`)
      .then((r) => r.ok ? r.json() : null)
      .then((json) => {
        const items = json?.data ?? [];
        if (items.length > 0) {
          setMessages(items.map((b: { title: string }) => b.title));
        }
      })
      .catch(() => {/* garde les fallbacks */});
  }, []);

  const repeated = [...messages, ...messages];

  return (
    <div className="bg-brand-navy text-white">
      <div className="max-w-[1400px] mx-auto px-4 md:px-8 h-9 flex items-center justify-between gap-4 text-xs font-sans overflow-hidden">

        {/* Left — contact */}
        <a
          href="tel:+2250102030405"
          className="hidden sm:flex items-center gap-1.5 text-white/80 hover:text-white transition-colors flex-shrink-0"
        >
          <HiPhone size={13} />
          <span>Appelez-nous : +225 01 02 03 04</span>
        </a>

        {/* Center — ticker animé */}
        <div className="flex-1 overflow-hidden min-w-0 mx-2">
          <div className="animate-marquee whitespace-nowrap inline-flex gap-16">
            {repeated.map((msg, i) => (
              <span key={i} className="text-white/85 font-semibold">{msg}</span>
            ))}
          </div>
        </div>

        {/* Right — social icons */}
        <div className="hidden sm:flex items-center gap-1.5 flex-shrink-0">
          {SOCIAL.map(({ label, href, Icon }) => (
            <a
              key={label}
              href={href}
              aria-label={label}
              className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/25 flex items-center justify-center transition-colors text-white"
            >
              <Icon size={12} />
            </a>
          ))}
        </div>

      </div>
    </div>
  );
}
