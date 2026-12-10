/**
 * Icônes centralisées — react-icons/hi2 (Heroicons v2)
 * Tous les composants exposent le même nom que l'ancienne API lucide-react
 * pour minimiser les changements dans les fichiers consommateurs.
 */
import type { IconType } from "react-icons";
export type { IconType };

export {
  HiExclamationTriangle  as AlertTriangle,
  HiArrowLeft            as ArrowLeft,
  HiArrowRight           as ArrowRight,
  HiBanknotes            as Banknote,
  HiChartBar             as BarChart2,
  HiBell                 as Bell,
  HiBriefcase            as Briefcase,
  HiCheck                as Check,
  HiCheckCircle          as CheckCircle,
  HiCheckCircle          as CheckCircle2,
  HiChevronDown          as ChevronDown,
  HiChevronLeft          as ChevronLeft,
  HiChevronRight         as ChevronRight,
  HiChevronUp            as ChevronUp,
  HiClock                as Clock,
  HiClipboardDocument    as Copy,
  HiEye                  as Eye,
  HiEyeSlash             as EyeOff,
  HiHeart                as Heart,
  HiHome                 as Home,
  HiPhoto                as Image,
  HiInformationCircle    as Info,
  HiSquares2X2           as LayoutGrid,
  HiArrowPath            as Loader2,
  HiArrowRightOnRectangle as LogIn,
  HiEnvelope             as Mail,
  HiBars3                as Menu,
  HiMapPin               as MapPin,
  HiChatBubbleLeftEllipsis as MessageCircle,
  HiChatBubbleLeft       as MessageSquare,
  HiMinus                as Minimize2,
  HiMinus                as Minus,
  HiEllipsisHorizontal   as MoreHorizontal,
  HiArchiveBox           as Package,
  HiPencil               as Pencil,
  HiPhone                as Phone,
  HiPlus                 as Plus,
  HiCloudArrowUp         as Save,
  HiMagnifyingGlass      as Search,
  HiPaperAirplane        as Send,
  HiShieldCheck          as ShieldCheck,
  HiShieldExclamation    as ShieldOff,
  HiShoppingBag          as ShoppingBag,
  HiShoppingCart         as ShoppingCart,
  HiAdjustmentsHorizontal as SlidersHorizontal,
  HiStar                 as Star,
  HiBuildingStorefront   as Store,
  HiTag                  as Tag,
  HiHandThumbUp          as ThumbsUp,
  HiTrash                as Trash2,
  HiArrowTrendingDown    as TrendingDown,
  HiArrowTrendingUp      as TrendingUp,
  HiTruck                as Truck,
  HiArrowUpTray          as Upload,
  HiUser                 as User,
  HiUserPlus             as UserPlus,
  HiUsers                as Users,
  HiWifi                 as Wifi,
  HiSignalSlash          as WifiOff,
  HiXMark                as X,
  HiXCircle              as XCircle,
  HiBolt                 as Zap,
  HiCpuChip              as Bot,
  HiCodeBracket          as Code,
  HiArrowUpRight         as ArrowUpRight,
  HiArrowDownRight       as ArrowDownRight,
  HiRectangleGroup       as LayoutDashboard,
  HiArrowLeftOnRectangle as LogOut,
  HiCog6Tooth            as Settings,
  HiKey                  as KeyRound,
  HiClipboardDocumentCheck as ClipboardCheck,
  HiSparkles             as Sparkles,
} from "react-icons/hi2";

// LucideIcon type → IconType (compatibilité avec les props existants)
export type LucideIcon = IconType;

// Circle — indicateur de statut CSS (pas d'équivalent direct en hi2)
export function Circle({ size = 24, className }: { size?: number; className?: string }) {
  return (
    <span
      className={className}
      style={{ display: "inline-block", width: size, height: size, borderRadius: "50%" }}
    />
  );
}

// ToggleRight — état actif d'un toggle
export function ToggleRight({ size = 24, className }: { size?: number; className?: string }) {
  const h = size;
  const w = Math.round(size * 1.8);
  const dot = Math.round(size * 0.65);
  return (
    <span
      className={className}
      style={{
        display:        "inline-flex",
        alignItems:     "center",
        justifyContent: "flex-end",
        width:          w,
        height:         h,
        borderRadius:   h,
        border:         "2px solid currentColor",
        padding:        "2px",
        boxSizing:      "border-box",
      }}
    >
      <span
        style={{
          width:        dot,
          height:       dot,
          borderRadius: "50%",
          background:   "currentColor",
        }}
      />
    </span>
  );
}

// ToggleLeft — état inactif d'un toggle
export function ToggleLeft({ size = 24, className }: { size?: number; className?: string }) {
  const h = size;
  const w = Math.round(size * 1.8);
  const dot = Math.round(size * 0.65);
  return (
    <span
      className={className}
      style={{
        display:        "inline-flex",
        alignItems:     "center",
        justifyContent: "flex-start",
        width:          w,
        height:         h,
        borderRadius:   h,
        border:         "2px solid currentColor",
        padding:        "2px",
        boxSizing:      "border-box",
      }}
    >
      <span
        style={{
          width:        dot,
          height:       dot,
          borderRadius: "50%",
          background:   "currentColor",
        }}
      />
    </span>
  );
}
