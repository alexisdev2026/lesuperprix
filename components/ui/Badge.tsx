import { cn } from "@/lib/utils";

interface BadgeProps {
  variant: "SALE" | "NEW" | "TOP" | "FLASH";
  className?: string;
}

const variantClasses: Record<BadgeProps["variant"], string> = {
  SALE: "bg-red-500 text-white",
  NEW: "bg-green-600 text-white",
  TOP: "bg-brand-orange text-white",
  FLASH: "bg-yellow-400 text-gray-900",
};

const variantLabels: Record<BadgeProps["variant"], string> = {
  SALE: "PROMO",
  NEW: "NOUVEAU",
  TOP: "TOP",
  FLASH: "FLASH",
};

export default function Badge({ variant, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-block px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wide",
        variantClasses[variant],
        className
      )}
    >
      {variantLabels[variant]}
    </span>
  );
}
