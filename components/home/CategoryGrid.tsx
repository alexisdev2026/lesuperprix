import Link from "next/link";
import { HiArrowRight } from "react-icons/hi2";
import type { Category } from "@/types";
import { CATEGORY_IMAGES } from "@/lib/mock-data";

interface CategoryGridProps {
  categories: Category[];
}

/** Cherche une image pour le slug donné, tolère les variantes de suffixe (-s, -es, etc.) */
function getImage(slug: string): string | undefined {
  if (CATEGORY_IMAGES[slug]) return CATEGORY_IMAGES[slug];
  // essaie sans le "s" ou "-es" final
  const stripped = slug.replace(/e?s$/, "");
  for (const key of Object.keys(CATEGORY_IMAGES)) {
    if (key.startsWith(stripped) || slug.startsWith(key.replace(/e?s$/, ""))) {
      return CATEGORY_IMAGES[key];
    }
  }
  return undefined;
}

export default function CategoryGrid({ categories }: CategoryGridProps) {
  if (!categories.length) return null;

  return (
    <section>
      {/* En-tête */}
      <div className="flex items-end justify-between mb-6">
        <div>
          <span className="inline-block text-xs font-bold text-brand-orange uppercase tracking-widest mb-1.5 font-sans">
            — Nos Catégories
          </span>
          <h2 className="font-display text-2xl md:text-3xl font-extrabold text-gray-900">
            Explorez nos univers
          </h2>
        </div>
        <Link
          href="/recherche"
          className="hidden sm:flex items-center gap-1.5 text-brand-navy text-sm font-semibold hover:text-brand-orange transition-colors"
        >
          Voir toutes les catégories
          <HiArrowRight size={15} />
        </Link>
      </div>

      {/* Rangée horizontale scrollable */}
      <div className="relative">
      <div className="flex gap-3 md:gap-4 overflow-x-auto pb-2 scrollbar-hide">
        {categories.map((cat) => {
          const imgSrc = getImage(cat.slug);
          return (
            <div
              key={cat.id}
              className="relative group flex-shrink-0 flex flex-col items-center gap-2.5 w-24 md:w-28"
            >
              {/* Lien vide couvrant toute la carte — pas de block content dans <a> */}
              <Link
                href={`/categories/${cat.slug}`}
                aria-label={cat.name}
                className="absolute inset-0 z-10"
              />
              {/* Carte image */}
              <div className="w-full aspect-square rounded-2xl bg-white border border-gray-100 shadow-sm group-hover:shadow-md group-hover:border-brand-orange/40 transition-all duration-200 overflow-hidden">
                {imgSrc ? (
                  <img
                    src={imgSrc}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gray-50">
                    <span className="text-4xl select-none">{cat.icon}</span>
                  </div>
                )}
              </div>
              {/* Nom */}
              <p className="font-sans font-semibold text-xs text-gray-700 text-center leading-snug group-hover:text-brand-orange transition-colors line-clamp-2 w-full">
                {cat.name}
              </p>
            </div>
          );
        })}
      </div>
      <div className="absolute right-0 top-0 bottom-2 w-12 bg-gradient-to-l from-[#F7F7F5] to-transparent pointer-events-none" />
      </div>
    </section>
  );
}
