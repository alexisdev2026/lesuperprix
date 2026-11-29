"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Tag,
  Star,
  Settings,
  LogOut,
  Store,
} from "@/lib/icons";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/vendeur", icon: LayoutDashboard, exact: true },
  { label: "Mon catalogue", href: "/vendeur/catalogue", icon: Package, exact: false },
  { label: "Commandes", href: "/vendeur/commandes", icon: ShoppingBag, exact: false },
  { label: "Promotions", href: "/vendeur/promos", icon: Tag, exact: false },
  { label: "Avis clients", href: "/vendeur/avis", icon: Star, exact: false },
  { label: "Parametres", href: "/vendeur/parametres", icon: Settings, exact: false },
];

export default function VendeurLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout, isAuthenticated } = useAuthStore();

  const isInscriptionPage = pathname.startsWith("/vendeur/inscription");

  useEffect(() => {
    if (isInscriptionPage) return;
    if (!isAuthenticated()) {
      router.replace("/connexion");
      return;
    }
    if (user?.role !== "VENDOR") {
      router.replace("/vendeur/inscription");
    }
  }, [isAuthenticated, user, router, isInscriptionPage]);

  // La page d'inscription est publique — pas de sidebar
  if (isInscriptionPage) return <>{children}</>;

  // Guard pour les pages dashboard
  if (!isAuthenticated() || user?.role !== "VENDOR") return null;

  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  const handleLogout = () => {
    logout();
    router.push("/connexion");
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar — desktop */}
      <aside className="hidden md:flex md:flex-col md:w-60 md:fixed md:inset-y-0 bg-white border-r border-gray-100 shadow-sm z-30">
        {/* Logo */}
        <div className="px-5 py-5 border-b border-gray-100">
          <Link href="/" className="block">
            <span className="font-display font-extrabold text-xl text-brand-navy">Le Super<span className="text-brand-orange"> Prix.</span></span>
          </Link>
          <span className="inline-block mt-1.5 bg-brand-orange/10 text-brand-orange text-xs font-semibold px-2 py-0.5 rounded-full">
            Espace Vendeur
          </span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Navigation vendeur">
          {NAV_ITEMS.map(({ label, href, icon: Icon, exact }) => {
            const active = isActive(href, exact);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors relative",
                  active
                    ? "bg-brand-orange/10 text-brand-orange"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                )}
              >
                {active && (
                  <span
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-brand-orange rounded-r-full"
                    aria-hidden="true"
                  />
                )}
                <Icon size={18} className="flex-shrink-0" />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Footer sidebar */}
        <div className="px-4 py-4 border-t border-gray-100">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-full bg-brand-orange/10 flex items-center justify-center flex-shrink-0">
              <Store size={16} className="text-brand-orange" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-gray-500 truncate">Connecte en tant que</p>
              <p className="text-xs font-semibold text-gray-800 truncate">
                {user?.name ?? "Vendeur"}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            aria-label="Se deconnecter"
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 transition-colors"
          >
            <LogOut size={16} />
            Deconnexion
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 md:ml-60 flex flex-col min-h-screen">
        {/* Mobile top bar */}
        <div className="md:hidden bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between sticky top-0 z-20">
          <Link href="/">
            <span className="font-display font-extrabold text-lg text-brand-navy">Le Super<span className="text-brand-orange"> Prix.</span></span>
          </Link>
          <span className="bg-brand-orange/10 text-brand-orange text-xs font-semibold px-2 py-0.5 rounded-full">
            Vendeur
          </span>
        </div>

        {/* Page content */}
        <main className="flex-1 pb-20 md:pb-0">{children}</main>
      </div>

      {/* Bottom nav — mobile */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-gray-100 z-30 flex items-center"
        aria-label="Navigation mobile vendeur"
      >
        {NAV_ITEMS.slice(0, 5).map(({ label, href, icon: Icon, exact }) => {
          const active = isActive(href, exact);
          // Labels raccourcis pour la nav mobile (espace tres limite)
          const mobileLabel: Record<string, string> = {
            "Mon catalogue": "Catalogue",
            "Avis clients": "Avis",
          };
          const displayLabel = mobileLabel[label] ?? label;
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex-1 flex flex-col items-center gap-0.5 py-2 text-xs font-medium transition-colors",
                active ? "text-brand-orange" : "text-gray-500 hover:text-gray-800"
              )}
            >
              <Icon size={20} />
              <span className="truncate max-w-[60px] text-center leading-tight">{displayLabel}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
