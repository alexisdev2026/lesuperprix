"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Users,
  Store,
  Tag,
  BarChart2,
  MessageCircle,
  Image,
  LayoutGrid,
  ShoppingBag,
  Truck,
  Mail,
  LogOut,
  ChevronRight,
  Menu,
  X,
  SlidersHorizontal,
  Sparkles,
} from "@/lib/icons";
import { useAuthStore } from "@/store/auth";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Dashboard",       href: "/admin",                icon: LayoutDashboard, exact: true  },
  { label: "Agents IA",       href: "/admin/agents",         icon: Sparkles,        exact: false },
  { label: "Produits",        href: "/admin/produits",       icon: Package,         exact: false },
  { label: "Commandes",       href: "/admin/commandes",      icon: ShoppingBag,     exact: false },
  { label: "Utilisateurs",    href: "/admin/utilisateurs",   icon: Users,           exact: false },
  { label: "Vendeurs",        href: "/admin/vendeurs",       icon: Store,           exact: false },
  { label: "Commissions",     href: "/admin/commissions",    icon: SlidersHorizontal, exact: false },
  { label: "Categories",      href: "/admin/categories",     icon: LayoutGrid,      exact: false },
  { label: "Sous-categories", href: "/admin/sous-categories",icon: ChevronRight,    exact: false },
  { label: "Bannieres",       href: "/admin/bannieres",      icon: Image,           exact: false },
  { label: "Coupons",         href: "/admin/coupons",        icon: Tag,             exact: false },
  { label: "Livraison",       href: "/admin/livraison",      icon: Truck,           exact: false },
  { label: "Newsletter",      href: "/admin/newsletter",     icon: Mail,            exact: false },
  { label: "Analytiques",     href: "/admin/analytiques",    icon: BarChart2,       exact: false },
  { label: "Chat support",    href: "/admin/chat",           icon: MessageCircle,   exact: false },
] as const;

// 5 items visibles dans la bottom bar, les autres dans le menu drawer
const BOTTOM_NAV_ITEMS = NAV_ITEMS.slice(0, 5);

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout, isAuthenticated } = useAuthStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // Attend que Zustand persist ait chargé localStorage
    const unsub = useAuthStore.persist.onFinishHydration(() => setHydrated(true));
    if (useAuthStore.persist.hasHydrated()) setHydrated(true);
    return unsub;
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (!isAuthenticated() || user?.role !== "ADMIN") {
      router.replace("/connexion");
    }
  }, [hydrated, isAuthenticated, user, router]);

  // Fermer le drawer quand on change de page
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  if (!hydrated) return null;
  if (!isAuthenticated() || user?.role !== "ADMIN") return null;

  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  const handleLogout = () => {
    logout();
    router.push("/connexion");
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar desktop */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-brand-navy z-30">
        {/* Logo + badge */}
        <div className="px-6 py-5 border-b border-white/10">
          <Link href="/" className="block">
            <span className="font-display font-extrabold text-xl text-white">Le Super Prix.</span>
          </Link>
          <span className="inline-flex items-center mt-2 bg-red-600 text-white text-xs font-bold px-2.5 py-0.5 rounded-full">
            Admin
          </span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Navigation admin">
          {NAV_ITEMS.map(({ label, href, icon: Icon, exact }) => {
            const active = isActive(href, exact);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium font-sans transition-colors relative",
                  active
                    ? "bg-white/10 text-white border-l-2 border-brand-orange pl-3"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                )}
              >
                <Icon size={18} className="flex-shrink-0" />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="px-4 py-4 border-t border-white/10">
          <div className="mb-3 px-1">
            <p className="text-xs text-white/50 font-sans truncate">{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            aria-label="Se deconnecter"
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium font-sans text-white/70 hover:bg-white/10 hover:text-white transition-colors"
          >
            <LogOut size={16} />
            Deconnexion
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 min-w-0 lg:ml-64 flex flex-col min-h-screen">
        {/* Mobile/tablette top bar */}
        <div className="lg:hidden bg-brand-navy px-4 py-3 flex items-center justify-between sticky top-0 z-20">
          <Link href="/">
            <span className="font-display font-extrabold text-lg text-white">Le Super Prix.</span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="bg-red-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
              Admin
            </span>
            <button
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Ouvrir le menu"
              className="text-white/80 hover:text-white p-1"
            >
              <Menu size={22} />
            </button>
          </div>
        </div>

        <main className="flex-1 pb-20 lg:pb-0">{children}</main>
      </div>

      {/* Bottom nav mobile (5 items principaux) */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 bg-brand-navy z-30 flex items-center border-t border-white/10"
        aria-label="Navigation mobile admin"
      >
        {BOTTOM_NAV_ITEMS.map(({ label, href, icon: Icon, exact }) => {
          const active = isActive(href, exact);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex-1 flex flex-col items-center gap-0.5 py-2 text-xs font-medium transition-colors",
                active ? "text-brand-orange" : "text-white/60 hover:text-white"
              )}
            >
              <Icon size={20} />
              <span className="truncate max-w-[50px] text-center leading-tight">{label}</span>
            </Link>
          );
        })}
        {/* Bouton "Plus" pour acceder au reste */}
        <button
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Voir toutes les sections"
          className={cn(
            "flex-1 flex flex-col items-center gap-0.5 py-2 text-xs font-medium transition-colors",
            mobileMenuOpen ? "text-brand-orange" : "text-white/60 hover:text-white"
          )}
        >
          <Menu size={20} />
          <span className="leading-tight">Plus</span>
        </button>
      </nav>

      {/* Drawer menu mobile — toutes les sections */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          {/* Overlay */}
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          {/* Drawer */}
          <div className="relative ml-auto w-72 max-w-[85vw] bg-brand-navy h-full flex flex-col shadow-2xl">
            {/* Header drawer */}
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <span className="font-display font-bold text-white">Menu Admin</span>
              <button
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Fermer le menu"
                className="text-white/70 hover:text-white p-1"
              >
                <X size={20} />
              </button>
            </div>

            {/* Nav links */}
            <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5" aria-label="Menu complet admin">
              {NAV_ITEMS.map(({ label, href, icon: Icon, exact }) => {
                const active = isActive(href, exact);
                return (
                  <Link
                    key={href}
                    href={href}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium font-sans transition-colors",
                      active
                        ? "bg-white/10 text-white border-l-2 border-brand-orange pl-3"
                        : "text-white/70 hover:bg-white/10 hover:text-white"
                    )}
                  >
                    <Icon size={18} className="flex-shrink-0" />
                    {label}
                  </Link>
                );
              })}
            </nav>

            {/* Logout */}
            <div className="px-4 py-4 border-t border-white/10">
              <p className="text-xs text-white/40 font-sans truncate mb-3 px-1">{user?.email}</p>
              <button
                onClick={handleLogout}
                aria-label="Se deconnecter"
                className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium font-sans text-white/70 hover:bg-white/10 hover:text-white transition-colors"
              >
                <LogOut size={16} />
                Deconnexion
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
