import Link from "next/link";
import type { Banner } from "@/types";

interface SidebarBannerProps {
  banner: Banner | null;
  gradient?: string;
}

export default function SidebarBanner({ banner, gradient = "from-brand-navy to-brand-forest" }: SidebarBannerProps) {
  if (!banner) {
    return (
      <div
        className={`w-full h-[660px] rounded-2xl bg-gradient-to-b ${gradient} flex flex-col items-center justify-center px-4 text-center select-none`}
      >
        <span className="text-5xl mb-4 opacity-25">🛍️</span>
        <p className="font-display font-extrabold text-white/30 text-xs uppercase tracking-widest">
          Votre pub ici
        </p>
      </div>
    );
  }

  return (
    <Link
      href={banner.link}
      aria-label={banner.title}
      className="relative block w-full h-[660px] rounded-2xl overflow-hidden group"
    >
      {/* Fond */}
      {banner.imageUrl ? (
        <img
          src={banner.imageUrl}
          alt={banner.title}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div className={`absolute inset-0 bg-gradient-to-b ${banner.bg}`} />
      )}

      {/* Overlay bas → lisibilité texte */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />

      {/* Contenu */}
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center text-center px-4 pb-6 z-10">
        {banner.emoji && (
          <span className="text-4xl mb-2 drop-shadow-lg">{banner.emoji}</span>
        )}
        <p className="font-display font-extrabold text-white text-sm leading-tight drop-shadow mb-1">
          {banner.title}
        </p>
        {banner.subtitle && (
          <p className="text-white/85 text-[11px] font-sans leading-snug mb-2">
            {banner.subtitle}
          </p>
        )}
        {banner.ctaLabel && (
          <span className="inline-block bg-brand-orange text-white text-[11px] font-bold px-3 py-1.5 rounded-full shadow-lg">
            {banner.ctaLabel}
          </span>
        )}
      </div>
    </Link>
  );
}
