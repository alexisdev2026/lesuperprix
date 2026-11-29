import type { IconType } from "react-icons";
import {
  HiShoppingCart,
  HiShoppingBag,
  HiSparkles,
  HiComputerDesktop,
  HiDevicePhoneMobile,
  HiHome,
  HiUser,
  HiBolt,
  HiFire,
  HiTag,
  HiHeart,
  HiGift,
  HiTruck,
  HiStar,
  HiGlobeAlt,
  HiCamera,
  HiMusicalNote,
  HiBookOpen,
  HiBeaker,
  HiTv,
  HiWrenchScrewdriver,
  HiCake,
  HiSun,
  HiTicket,
} from "react-icons/hi2";

const ICON_MAP: Record<string, IconType> = {
  "smartphone":        HiDevicePhoneMobile,
  "monitor":           HiComputerDesktop,
  "tv":                HiTv,
  "camera":            HiCamera,
  "shirt":             HiTag,
  "sparkles":          HiSparkles,
  "heart":             HiHeart,
  "home":              HiHome,
  "wrench":            HiWrenchScrewdriver,
  "shopping-basket":   HiShoppingCart,
  "shopping-cart":     HiShoppingCart,
  "shopping-bag":      HiShoppingBag,
  "cake":              HiCake,
  "dumbbell":          HiBolt,
  "fire":              HiFire,
  "trophy":            HiStar,
  "ticket":            HiTicket,
  "person-standing":   HiUser,
  "user":              HiUser,
  "gift":              HiGift,
  "truck":             HiTruck,
  "globe":             HiGlobeAlt,
  "music":             HiMusicalNote,
  "book":              HiBookOpen,
  "beaker":            HiBeaker,
  "sun":               HiSun,
};

interface CategoryIconProps {
  icon: string;
  size?: number;
  className?: string;
}

export default function CategoryIcon({ icon, size = 24, className }: CategoryIconProps) {
  const Icon = ICON_MAP[icon.toLowerCase()];

  if (Icon) {
    return <Icon size={size} className={className} />;
  }

  // Fallback : emoji ou texte brut
  return (
    <span className={className} style={{ fontSize: size }} aria-hidden="true">
      {icon}
    </span>
  );
}
