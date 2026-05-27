"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { CATEGORIES } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export default function NavCategories() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Catégories"
      className="bg-white border-b border-gray-100 shadow-sm"
    >
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex overflow-x-auto scrollbar-hide gap-1 py-2">
          {CATEGORIES.map((cat) => {
            const href = `/categories/${cat.slug}`;
            const isActive = pathname === href;
            return (
              <Link
                key={cat.id}
                href={href}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors flex-shrink-0",
                  isActive
                    ? "text-brand-orange border-b-2 border-brand-orange bg-orange-50"
                    : "text-gray-600 hover:text-brand-orange hover:bg-orange-50"
                )}
              >
                <span aria-hidden="true">{cat.icon}</span>
                <span>{cat.name}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
