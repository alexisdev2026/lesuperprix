"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  MapPin,
  Heart,
  LogOut,
  Star,
  MessageSquare,
} from "@/lib/icons";
import { useAuthStore } from "@/store/auth";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/compte", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/compte/commandes", label: "Mes commandes", icon: Package, exact: false },
  { href: "/compte/adresses", label: "Mes adresses", icon: MapPin, exact: false },
  { href: "/compte/favoris", label: "Mes favoris", icon: Heart, exact: false },
  { href: "/compte/avis", label: "Mes avis", icon: Star, exact: false },
  { href: "/compte/sav", label: "SAV", icon: MessageSquare, exact: false },
] as const;

export default function CompteLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, logout } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push("/connexion");
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated()) return null;

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  const firstName = user?.name?.split(" ")[0] ?? "Utilisateur";
  const initials = user?.name
    ? user.name
        .split(" ")
        .slice(0, 2)
        .map((n) => n[0])
        .join("")
        .toUpperCase()
    : "U";

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 md:py-10">
      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar desktop / menu mobile */}
        <aside className="md:w-64 flex-shrink-0">
          {/* Avatar + nom */}
          <div className="hidden md:flex items-center gap-3 mb-6 p-4 bg-white rounded-xl border border-gray-100 shadow-sm">
            <div className="w-12 h-12 rounded-full bg-brand-orange flex items-center justify-center flex-shrink-0">
              {user?.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <span className="text-white font-bold font-display text-lg">
                  {initials}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <p className="font-bold font-display text-gray-900 truncate">
                {user?.name}
              </p>
              <p className="text-xs text-gray-400 font-sans truncate">{user?.email}</p>
            </div>
          </div>

          {/* Navigation desktop */}
          <nav className="hidden md:flex flex-col gap-1">
            {NAV_ITEMS.map(({ href, label, icon: Icon, exact }) => {
              const active = exact ? pathname === href : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium font-sans transition-colors",
                    active
                      ? "bg-brand-orange text-white"
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                  )}
                >
                  <Icon size={18} />
                  {label}
                </Link>
              );
            })}

            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium font-sans text-red-500 hover:bg-red-50 transition-colors mt-2 border border-red-200"
            >
              <LogOut size={18} />
              Se deconnecter
            </button>
          </nav>

          {/* Menu horizontal scroll — mobile */}
          <div className="md:hidden">
            {/* Avatar compact */}
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-brand-orange flex items-center justify-center flex-shrink-0">
                <span className="text-white font-bold font-display">
                  {initials}
                </span>
              </div>
              <div className="min-w-0">
                <p className="font-bold font-display text-gray-900 text-sm truncate">
                  Bonjour, {firstName}
                </p>
              </div>
              <button
                onClick={handleLogout}
                aria-label="Se deconnecter"
                className="ml-auto p-2 text-red-400 hover:text-red-600 transition-colors"
              >
                <LogOut size={18} />
              </button>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
              {NAV_ITEMS.map(({ href, label, icon: Icon, exact }) => {
                const active = exact ? pathname === href : pathname.startsWith(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    className={cn(
                      "flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium font-sans whitespace-nowrap transition-colors flex-shrink-0",
                      active
                        ? "bg-brand-orange text-white"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    )}
                  >
                    <Icon size={14} />
                    {label}
                  </Link>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Contenu principal */}
        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
}
