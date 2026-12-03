import Link from "next/link";
import { HiArrowRight } from "react-icons/hi2";
import CategoryIcon from "@/components/ui/CategoryIcon";
import ProductCard from "@/components/product/ProductCard";
import { Product } from "@/types";

interface CategoryRowProps {
  name: string;
  slug: string;
  icon: string;
  products: Product[];
}

export default function CategoryRow({ name, slug, icon, products }: CategoryRowProps) {
  if (!products.length) return null;

  return (
    <section aria-labelledby={`cat-${slug}-heading`}>
      {/* Section header */}
      <div className="flex items-end justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-navy/10 flex items-center justify-center flex-shrink-0">
            <CategoryIcon icon={icon} size={20} className="text-brand-navy" />
          </div>
          <div>
            <span className="text-xs font-bold text-brand-orange uppercase tracking-widest font-sans">— Catégorie</span>
            <h2
              id={`cat-${slug}-heading`}
              className="font-display font-extrabold text-xl text-gray-900"
            >
              {name}
            </h2>
          </div>
        </div>
        <Link
          href={`/categories/${slug}`}
          className="hidden sm:flex items-center gap-1.5 text-brand-navy text-sm font-bold hover:underline underline-offset-4"
        >
          Voir plus
          <HiArrowRight size={15} />
        </Link>
      </div>

      {/* Produits */}
      <div className="relative lg:hidden">
        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
          {products.map((p) => (
            <div key={p.id} className="min-w-[210px] flex-shrink-0">
              <ProductCard product={p} />
            </div>
          ))}
        </div>
        <div className="absolute right-0 top-0 bottom-2 w-14 bg-gradient-to-l from-[#F7F7F5] to-transparent pointer-events-none" />
      </div>
      <div className="hidden lg:grid lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>

      {/* Separator */}
      <div className="mt-8 border-t border-gray-100" />
    </section>
  );
}
