"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

const CITIES = ["Abidjan", "Bouaké", "Yamoussoukro", "San-Pédro"];

export default function Topbar() {
  const [city, setCity] = useState("Abidjan");
  const [open, setOpen] = useState(false);

  return (
    <div className="bg-brand-navy text-white h-8 flex items-center px-4 md:px-6 text-xs">
      <div className="flex items-center gap-4 flex-1">
        <span>📦 Livraison 24-48h à Abidjan</span>
        <span className="hidden sm:inline">💵 Cash à la livraison</span>
      </div>
      <div className="flex items-center gap-4">
        <a
          href="/vendeur/inscription"
          className="hidden md:inline hover:text-orange-300 transition-colors"
        >
          Devenir vendeur
        </a>

        {/* City selector */}
        <div className="relative">
          <button
            onClick={() => setOpen((v) => !v)}
            aria-label="Choisir votre ville"
            className="flex items-center gap-1 hover:text-orange-300 transition-colors"
          >
            <span>{city}</span>
            <ChevronDown size={12} />
          </button>
          {open && (
            <div className="absolute right-0 top-full mt-1 bg-white text-gray-800 rounded shadow-lg z-50 min-w-[130px]">
              {CITIES.map((c) => (
                <button
                  key={c}
                  onClick={() => { setCity(c); setOpen(false); }}
                  className="block w-full text-left px-3 py-1.5 text-xs hover:bg-orange-50 hover:text-brand-orange transition-colors"
                >
                  {c}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
