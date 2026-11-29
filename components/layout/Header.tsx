"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  HiMagnifyingGlass, HiUser, HiShoppingCart, HiHeart,
  HiXMark, HiChevronDown,
} from "react-icons/hi2";
import { Menu, X } from "@/lib/icons";
import { useCartStore } from "@/store/cart";
import { useUIStore } from "@/store/ui";
import { useAuthStore } from "@/store/auth";
import CartDrawer from "@/components/cart/CartDrawer";
import NavCategories from "@/components/layout/NavCategories";

const NAV_LINKS = [
  { label: "Accueil",   href: "/" },
  { label: "Boutique",  href: "/recherche" },
  { label: "À propos",  href: "/apropos" },
  { label: "Contact",   href: "/contact" },
];

const CATEGORY_LINKS = [
  { label: "Électronique",           href: "/categories/electronique" },
  { label: "Téléphones & Tablettes", href: "/categories/telephones-tablettes" },
  { label: "Mode Femme",             href: "/categories/mode-femme" },
  { label: "Mode Homme",             href: "/categories/mode-homme" },
  { label: "Maison & Cuisine",       href: "/categories/maison-cuisine" },
  { label: "Sports & Loisirs",       href: "/categories/sports-loisirs" },
  { label: "Beauté & Santé",         href: "/categories/beaute-sante" },
  { label: "Informatique",           href: "/categories/informatique" },
];

export default function Header() {
  const pathname = usePathname();
  const router   = useRouter();

  const [searchOpen,  setSearchOpen]  = useState(false);
  const [query,       setQuery]       = useState("");
  const [catOpen,     setCatOpen]     = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileOpen,  setMobileOpen]  = useState(false);
  const [mounted,     setMounted]     = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const itemCount = useCartStore((s) => s.itemCount());
  const openCart  = useUIStore((s) => s.openCart);
  const { user, isAuthenticated, logout } = useAuthStore();

  const headerRef = useRef<HTMLDivElement>(null);

  const submit = () => {
    const q = query.trim();
    if (!q) return;
    router.push(`/recherche?q=${encodeURIComponent(q)}`);
    setSearchOpen(false);
    setQuery("");
  };

  const handleLogout = () => {
    logout();
    setAccountOpen(false);
    router.push("/connexion");
  };

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setCatOpen(false);
        setAccountOpen(false);
      }
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-100 shadow-sm" ref={headerRef}>

      {/* ══ Main bar ══ */}
      <div className="max-w-[1400px] mx-auto px-4 md:px-8 h-16 flex items-center gap-3 md:gap-5">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 flex-shrink-0">
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" className="flex-shrink-0">
            <circle cx="18" cy="18" r="18" fill="#F15A24"/>
            <path d="M12 16C12 10.5 14.5 8 18 8C21.5 8 24 10.5 24 16" stroke="white" strokeWidth="2.2" strokeLinecap="round" fill="none"/>
            <rect x="10" y="16" width="16" height="11.5" rx="2.5" fill="white"/>
          </svg>
          <div className="leading-none">
            <p className="font-display text-base md:text-lg font-extrabold text-brand-navy tracking-tight leading-tight">
              Le Super<span className="text-brand-orange"> Prix.</span>
            </p>
            <p className="text-[9px] font-sans text-gray-400 tracking-wide mt-0.5">Le meilleur prix, le bon choix</p>
          </div>
        </Link>

        {/* ── Nav links (desktop) ── */}
        <nav className="hidden lg:flex items-center gap-0.5 flex-shrink-0">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`px-3 py-2 text-sm font-semibold font-sans transition-colors ${
                isActive(link.href)
                  ? "text-brand-orange border-b-2 border-brand-orange"
                  : "text-gray-600 hover:text-brand-navy"
              }`}
            >
              {link.label}
            </Link>
          ))}

          {/* Catégories dropdown */}
          <div className="relative">
            <button
              onClick={() => { setCatOpen((v) => !v); setAccountOpen(false); }}
              className={`flex items-center gap-1 px-3 py-2 text-sm font-semibold font-sans transition-colors ${
                pathname.startsWith("/categories")
                  ? "text-brand-orange border-b-2 border-brand-orange"
                  : "text-gray-600 hover:text-brand-navy"
              }`}
            >
              Catégories
              <HiChevronDown size={14} className={`transition-transform duration-200 ${catOpen ? "rotate-180" : ""}`} />
            </button>

            {catOpen && (
              <div className="absolute left-0 top-full mt-1 w-56 bg-white border border-gray-100 rounded-2xl shadow-xl z-50 py-2 overflow-hidden">
                {CATEGORY_LINKS.map((cat) => (
                  <Link
                    key={cat.href}
                    href={cat.href}
                    onClick={() => setCatOpen(false)}
                    className="flex items-center px-4 py-2.5 text-sm font-sans text-gray-700 hover:bg-brand-navy/5 hover:text-brand-navy transition-colors"
                  >
                    {cat.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </nav>

        {/* ── Search bar ── */}
        <form
          onSubmit={(e) => { e.preventDefault(); submit(); }}
          className="hidden md:flex flex-1 max-w-[480px] ml-auto lg:ml-0"
        >
          <div className="flex w-full h-10 rounded-full border border-gray-200 overflow-hidden focus-within:border-brand-navy focus-within:ring-1 focus-within:ring-brand-navy transition-all">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
              placeholder="Rechercher un produit..."
              className="flex-1 px-4 py-2 text-sm font-sans bg-transparent focus:outline-none text-gray-700 placeholder:text-gray-400"
            />
            <button
              type="submit"
              aria-label="Rechercher"
              className="bg-brand-navy hover:bg-brand-orange text-white px-4 flex-shrink-0 flex items-center justify-center transition-colors"
            >
              <HiMagnifyingGlass size={16} />
              <span className="ml-1.5 text-sm font-bold font-sans hidden xl:inline">Chercher</span>
            </button>
          </div>
        </form>

        {/* ── Actions (right) ── */}
        <div className="flex items-center gap-1 ml-auto lg:ml-0 flex-shrink-0">

          {/* Search icon — mobile only */}
          <button
            onClick={() => { setSearchOpen((v) => !v); setCatOpen(false); setAccountOpen(false); }}
            aria-label="Rechercher"
            className="md:hidden w-10 h-10 rounded-full text-gray-500 hover:text-brand-navy hover:bg-gray-100 flex items-center justify-center transition-colors"
          >
            <HiMagnifyingGlass size={20} />
          </button>

          {/* Account */}
          <div className="relative">
            <button
              onClick={() => { setAccountOpen((v) => !v); setCatOpen(false); }}
              aria-label="Mon compte"
              className="w-10 h-10 rounded-full text-gray-500 hover:text-brand-navy hover:bg-gray-100 flex items-center justify-center transition-colors"
            >
              {mounted && isAuthenticated() ? (
                <span className="w-7 h-7 rounded-full bg-brand-navy text-white text-xs font-bold flex items-center justify-center">
                  {user?.name?.charAt(0)}
                </span>
              ) : (
                <HiUser size={20} />
              )}
            </button>

            {accountOpen && (
              <div className="absolute right-0 top-full mt-2 w-52 bg-white border border-gray-100 rounded-2xl shadow-xl z-50 py-2 overflow-hidden">
                {mounted && isAuthenticated() ? (
                  <>
                    <div className="px-4 py-3 border-b border-gray-50">
                      <p className="text-sm font-bold text-gray-900 truncate">{user?.name}</p>
                      <p className="text-xs text-gray-400 truncate">{user?.email}</p>
                    </div>
                    <Link href="/compte"           onClick={() => setAccountOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm font-sans text-gray-700 hover:bg-brand-navy/5 hover:text-brand-navy transition-colors"><HiUser size={15} /> Mon compte</Link>
                    <Link href="/compte/commandes" onClick={() => setAccountOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm font-sans text-gray-700 hover:bg-brand-navy/5 hover:text-brand-navy transition-colors"><HiShoppingCart size={15} /> Mes commandes</Link>
                    <Link href="/compte/favoris"   onClick={() => setAccountOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm font-sans text-gray-700 hover:bg-brand-navy/5 hover:text-brand-navy transition-colors"><HiHeart size={15} /> Mes favoris</Link>
                    <div className="border-t border-gray-100 my-1" />
                    <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-sans text-red-500 hover:bg-red-50 transition-colors">Déconnexion</button>
                  </>
                ) : (
                  <>
                    <div className="px-3 py-3 flex flex-col gap-2">
                      <Link href="/connexion"   onClick={() => setAccountOpen(false)} className="w-full text-center py-2.5 rounded-xl bg-brand-navy text-white text-sm font-bold hover:bg-brand-orange transition-colors">Se connecter</Link>
                      <Link href="/inscription" onClick={() => setAccountOpen(false)} className="w-full text-center py-2.5 rounded-xl border border-gray-200 text-gray-700 text-sm font-semibold hover:bg-gray-50 transition-colors">Créer un compte</Link>
                    </div>
                    <div className="border-t border-gray-100 my-1" />
                    <Link href="/compte/commandes" onClick={() => setAccountOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm font-sans text-gray-700 hover:bg-brand-navy/5 hover:text-brand-navy transition-colors"><HiShoppingCart size={15} /> Mes commandes</Link>
                    <Link href="/compte/favoris"   onClick={() => setAccountOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm font-sans text-gray-700 hover:bg-brand-navy/5 hover:text-brand-navy transition-colors"><HiHeart size={15} /> Mes favoris</Link>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Wishlist */}
          <Link
            href="/compte/favoris"
            aria-label="Mes favoris"
            className="w-10 h-10 rounded-full text-gray-500 hover:text-brand-navy hover:bg-gray-100 items-center justify-center transition-colors hidden sm:flex"
          >
            <HiHeart size={20} />
          </Link>

          {/* Cart */}
          <button
            onClick={openCart}
            aria-label="Mon panier"
            className="relative w-10 h-10 rounded-full text-gray-500 hover:text-brand-navy hover:bg-gray-100 flex items-center justify-center transition-colors"
          >
            <HiShoppingCart size={21} />
            {mounted && itemCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[16px] h-4 bg-brand-orange text-white text-[9px] font-bold rounded-full flex items-center justify-center px-0.5">
                {itemCount > 99 ? "99+" : itemCount}
              </span>
            )}
          </button>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(true)}
            aria-label="Menu"
            className="lg:hidden w-10 h-10 rounded-full text-gray-500 hover:bg-gray-100 flex items-center justify-center transition-colors"
          >
            <Menu size={22} />
          </button>
        </div>
      </div>

      {/* ── Category strip ── */}
      <NavCategories />

      {/* ── Search expandable (mobile) ── */}
      {searchOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 py-3 shadow-sm">
          <div className="flex gap-2">
            <div className="flex flex-1 h-10 rounded-full border border-gray-200 overflow-hidden focus-within:border-brand-navy focus-within:ring-1 focus-within:ring-brand-navy transition-all">
              <div className="flex items-center pl-3 text-gray-400">
                <HiMagnifyingGlass size={16} />
              </div>
              <input
                autoFocus
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && submit()}
                placeholder="Rechercher un produit..."
                className="flex-1 px-3 py-2 text-sm font-sans bg-transparent focus:outline-none"
              />
            </div>
            <button
              onClick={submit}
              className="h-10 bg-brand-navy hover:bg-brand-orange text-white text-sm font-bold font-sans px-5 rounded-full transition-colors flex-shrink-0"
            >
              OK
            </button>
            <button
              onClick={() => { setSearchOpen(false); setQuery(""); }}
              aria-label="Fermer"
              className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 flex-shrink-0"
            >
              <HiXMark size={18} />
            </button>
          </div>
        </div>
      )}

      {/* ── Mobile drawer ── */}
      {mobileOpen && (
        <>
          <div className="fixed inset-0 bg-black/50 z-50 lg:hidden" onClick={() => setMobileOpen(false)} aria-hidden="true" />
          <div className="fixed inset-y-0 left-0 w-80 max-w-[90vw] bg-white z-50 shadow-2xl flex flex-col lg:hidden">

            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <svg width="30" height="30" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="18" cy="18" r="18" fill="#F15A24"/>
                  <path d="M12 16C12 10.5 14.5 8 18 8C21.5 8 24 10.5 24 16" stroke="white" strokeWidth="2.2" strokeLinecap="round" fill="none"/>
                  <rect x="10" y="16" width="16" height="11.5" rx="2.5" fill="white"/>
                </svg>
                <span className="font-display text-lg font-extrabold text-brand-navy leading-none">
                  Le Super<span className="text-brand-orange"> Prix.</span>
                </span>
              </div>
              <button onClick={() => setMobileOpen(false)} aria-label="Fermer" className="w-8 h-8 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-100 transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="px-4 py-3 border-b border-gray-50">
              <div className="flex h-10 rounded-full border border-gray-200 overflow-hidden">
                <div className="flex items-center pl-3 text-gray-400"><HiMagnifyingGlass size={16} /></div>
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { submit(); setMobileOpen(false); } }}
                  placeholder="Rechercher..."
                  className="flex-1 px-3 py-2 text-sm font-sans bg-transparent focus:outline-none"
                />
              </div>
            </div>

            <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
              {mounted && isAuthenticated() ? (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-brand-navy flex items-center justify-center text-white font-bold font-display flex-shrink-0">
                    {user?.name?.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-gray-900 truncate">{user?.name}</p>
                    <p className="text-xs text-gray-500 font-sans truncate">{user?.email}</p>
                  </div>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Link href="/connexion"   onClick={() => setMobileOpen(false)} className="flex-1 text-center py-2.5 rounded-xl bg-brand-navy text-white text-sm font-bold hover:bg-brand-orange transition-colors">Se connecter</Link>
                  <Link href="/inscription" onClick={() => setMobileOpen(false)} className="flex-1 text-center py-2.5 rounded-xl border border-gray-200 text-gray-700 text-sm font-semibold hover:bg-gray-50 transition-colors">S'inscrire</Link>
                </div>
              )}
            </div>

            <nav className="flex-1 overflow-y-auto py-2">
              <p className="px-4 pt-3 pb-1 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Navigation</p>
              {[
                { href: "/",             label: "Accueil" },
                { href: "/recherche",    label: "Boutique" },
                { href: "/ventes-flash", label: "⚡ Ventes Flash" },
                { href: "/apropos",      label: "À propos" },
                { href: "/contact",      label: "Contact" },
              ].map((item) => (
                <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)}
                  className="flex items-center px-4 py-3 text-sm font-sans text-gray-700 hover:bg-brand-navy/5 hover:text-brand-navy transition-colors">
                  {item.label}
                </Link>
              ))}

              <div className="border-t border-gray-100 mx-4 my-2" />
              <p className="px-4 pb-1 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Catégories</p>
              {CATEGORY_LINKS.map((cat) => (
                <Link key={cat.href} href={cat.href} onClick={() => setMobileOpen(false)}
                  className="flex items-center px-4 py-2.5 text-sm font-sans text-gray-600 hover:bg-brand-navy/5 hover:text-brand-navy transition-colors">
                  {cat.label}
                </Link>
              ))}

              {mounted && isAuthenticated() && (
                <>
                  <div className="border-t border-gray-100 mx-4 my-2" />
                  <p className="px-4 pb-1 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Mon compte</p>
                  {[
                    { href: "/compte",           label: "Tableau de bord" },
                    { href: "/compte/commandes", label: "Mes commandes" },
                    { href: "/compte/favoris",   label: "Mes favoris" },
                  ].map((item) => (
                    <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)}
                      className="flex items-center px-4 py-2.5 text-sm font-sans text-gray-700 hover:bg-brand-navy/5 hover:text-brand-navy transition-colors">
                      {item.label}
                    </Link>
                  ))}
                  <div className="border-t border-gray-100 mx-4 my-2" />
                  <button onClick={() => { handleLogout(); setMobileOpen(false); }}
                    className="w-full flex items-center px-4 py-3 text-sm font-sans text-red-500 hover:bg-red-50 transition-colors">
                    Déconnexion
                  </button>
                </>
              )}

              <div className="border-t border-gray-100 mx-4 my-2" />
              <div className="px-4 py-3">
                <Link href="/vendeur/inscription" onClick={() => setMobileOpen(false)}
                  className="block w-full text-center py-3 rounded-xl bg-brand-navy text-white text-sm font-bold hover:bg-brand-orange transition-colors">
                  Devenir vendeur
                </Link>
              </div>
            </nav>


          </div>
        </>
      )}

      <CartDrawer />
    </header>
  );
}
