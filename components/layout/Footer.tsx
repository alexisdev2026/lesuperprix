"use client";

"use client";

import Link from "next/link";
import { useState } from "react";
import { HiArrowRight, HiPhone, HiCheckCircle } from "react-icons/hi2";
import { FaFacebook, FaInstagram, FaTiktok, FaYoutube } from "react-icons/fa6";
import { newsletterApi } from "@/lib/api";

const USEFUL_LINKS = [
  { label: "Accueil",         href: "/" },
  { label: "Boutique",        href: "/recherche" },
  { label: "Ventes Flash",    href: "/ventes-flash" },
  { label: "À propos",        href: "/apropos" },
  { label: "Contact",         href: "/contact" },
];

const SOCIAL = [
  { label: "Facebook",  href: "#", Icon: FaFacebook  },
  { label: "Instagram", href: "#", Icon: FaInstagram },
  { label: "TikTok",    href: "#", Icon: FaTiktok    },
  { label: "YouTube",   href: "#", Icon: FaYoutube   },
];

export default function Footer() {
  const [email, setEmail]       = useState("");
  const [nlLoading, setNlLoad]  = useState(false);
  const [nlDone, setNlDone]     = useState(false);
  const [nlError, setNlError]   = useState("");

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) { setNlError("Email invalide"); return; }
    setNlLoad(true); setNlError("");
    try {
      await newsletterApi.subscribe(email);
      setNlDone(true); setEmail("");
    } catch {
      setNlError("Erreur — réessayez.");
    } finally {
      setNlLoad(false);
    }
  };

  return (
    <footer className="bg-brand-dark text-white mt-8">
      <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* Col 1 — Brand */}
          <div>
            <p className="font-display text-2xl font-extrabold text-white leading-tight">
              Le Super<span className="text-brand-orange"> Prix.</span>
            </p>
            <p className="text-[10px] font-sans text-white/40 tracking-[0.1em] uppercase mt-1 mb-5">Le meilleur prix, le bon choix</p>
            <p className="text-sm text-white/50 font-sans leading-relaxed mb-5">
              Votre boutique en ligne pour un quotidien plus simple et plus connecté.
            </p>

          </div>

          {/* Col 2 — Liens utiles */}
          <div>
            <h3 className="font-display font-bold text-sm text-white uppercase tracking-widest mb-5">
              Liens utiles
            </h3>
            <ul className="space-y-3">
              {USEFUL_LINKS.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm text-white/50 hover:text-white hover:translate-x-1 inline-block transition-all font-sans">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3 — Suivez-nous */}
          <div>
            <h3 className="font-display font-bold text-sm text-white uppercase tracking-widest mb-5">
              Suivez-nous
            </h3>
            <div className="flex items-center gap-3 mb-6">
              {SOCIAL.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-10 h-10 rounded-full bg-white/10 hover:bg-brand-orange flex items-center justify-center transition-colors text-white"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
            <div className="text-sm text-white/40 font-sans space-y-1">
              <p>Lun – Sam : 8h à 20h</p>
              <a href="tel:+22501020304" className="flex items-center gap-1.5 hover:text-white/70 transition-colors">
                <HiPhone size={13} />
                +225 01 02 03 04 05
              </a>
            </div>
          </div>

          {/* Col 4 — Newsletter */}
          <div>
            <h3 className="font-display font-bold text-sm text-white uppercase tracking-widest mb-2">
              Newsletter
            </h3>
            <p className="text-xs text-white/40 font-sans mb-5 leading-relaxed">
              Recevez nos offres exclusives et nos nouveautés !
            </p>
            {nlDone ? (
              <div className="flex items-center gap-2 text-green-400 text-sm font-sans">
                <HiCheckCircle size={18} />
                Inscription confirmée !
              </div>
            ) : (
              <form onSubmit={handleNewsletter}>
                <div className="flex rounded-full border border-white/15 overflow-hidden focus-within:border-brand-orange transition-all">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); if (nlError) setNlError(""); }}
                    placeholder="Votre adresse e-mail"
                    className="flex-1 bg-transparent text-sm font-sans text-white placeholder:text-white/30 px-4 py-2.5 focus:outline-none min-w-0"
                  />
                  <button
                    type="submit"
                    disabled={nlLoading}
                    aria-label="S'inscrire à la newsletter"
                    className="bg-brand-orange hover:bg-orange-600 disabled:opacity-60 text-white px-4 flex items-center justify-center transition-colors flex-shrink-0"
                  >
                    <HiArrowRight size={16} />
                  </button>
                </div>
                {nlError && <p className="text-xs text-red-400 mt-1.5">{nlError}</p>}
              </form>
            )}
          </div>

        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/8">
        <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/30 font-sans">
          <p>&copy; {new Date().getFullYear()} Le Super Prix. Tous droits réservés.</p>
          <div className="flex items-center gap-4">
            <Link href="/aide" className="hover:text-white/60 transition-colors">Conditions générales</Link>
            <span className="text-white/15">|</span>
            <Link href="/confidentialite" className="hover:text-white/60 transition-colors">Politique de confidentialité</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
