import Link from "next/link";
import { HiArrowRight } from "react-icons/hi2";
import type { Category } from "@/types";

const CATEGORY_IMAGES: Record<string, string> = {
  "telephones":                    "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=300&q=80",
  "informatique":                  "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=300&q=80",
  "electronique":                  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&q=80",
  "montres":                       "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&q=80",
  "gaming":                        "https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=300&q=80",
  "sacs-bagages":                  "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=300&q=80",
  "chaussures":                    "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&q=80",
  "mode-femme":                    "https://images.unsplash.com/photo-1445205170230-053b83016050?w=300&q=80",
  "mode-homme":                    "https://images.unsplash.com/photo-1617137968427-85924c800a22?w=300&q=80",
  "maison-cuisine":                "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=300&q=80",
  "beaute-sante":                  "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=300&q=80",
  "sports-loisirs":                "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=300&q=80",
  "telephones-tablettes":          "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=300&q=80",
  "telephones-et-tablettes":       "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=300&q=80",
  "mode-femmes":                   "https://images.unsplash.com/photo-1445205170230-053b83016050?w=300&q=80",
  "mode-hommes":                   "https://images.unsplash.com/photo-1617137968427-85924c800a22?w=300&q=80",
  "sport-loisirs":                 "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=300&q=80",
  "alimentation":                  "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=300&q=80",
  "electronique-informatique":     "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=300&q=80",
  "electronique-et-informatique":  "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=300&q=80",
  "beaute":                        "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=300&q=80",
  "sport":                         "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=300&q=80",
  "maison":                        "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=300&q=80",
  "cuisine":                       "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=300&q=80",
};

interface CategoryGridProps {
  categories: Category[];
}

/** Cherche une image pour le slug donné, tolère les variantes de suffixe (-s, -es, etc.) */
function getImage(slug: string): string | undefined {
  if (CATEGORY_IMAGES[slug]) return CATEGORY_IMAGES[slug];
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

      <div className="relative">
        <div className="flex gap-3 md:gap-4 overflow-x-auto pb-2 scrollbar-hide">
          {categories.map((cat) => {
            const imgSrc = getImage(cat.slug);
            return (
              <div
                key={cat.id}
                className="relative group flex-shrink-0 flex flex-col items-center gap-2.5 w-24 md:w-28"
              >
                <Link
                  href={`/categories/${cat.slug}`}
                  aria-label={cat.name}
                  className="absolute inset-0 z-10"
                />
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
