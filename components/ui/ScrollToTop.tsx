"use client";

import { useState, useEffect } from "react";
import { HiChevronUp, HiChevronDown } from "react-icons/hi2";

export default function ScrollToTop() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 120);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleClick = () => {
    if (scrolled) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
    }
  };

  return (
    <button
      onClick={handleClick}
      aria-label={scrolled ? "Remonter en haut" : "Défiler vers le bas"}
      className="fixed bottom-[5.5rem] right-6 md:bottom-24 md:right-8 z-40 w-10 h-10 rounded-full bg-brand-navy text-white shadow-lg flex items-center justify-center hover:bg-brand-navy/80 transition-all duration-200 hover:scale-105 active:scale-95"
    >
      {scrolled ? <HiChevronUp size={18} /> : <HiChevronDown size={18} />}
    </button>
  );
}
