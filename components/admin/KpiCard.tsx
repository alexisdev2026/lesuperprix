import { LucideIcon, TrendingUp, TrendingDown } from "@/lib/icons";
import { cn } from "@/lib/utils";

interface KpiCardProps {
  title: string;
  value: string;
  growth?: number;
  icon: LucideIcon;
  color?: string;
}

export default function KpiCard({ title, value, growth, icon: Icon, color = "text-brand-orange" }: KpiCardProps) {
  const isPositive = growth !== undefined && growth >= 0;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-3 sm:p-5 flex flex-col gap-2 sm:gap-3">
      <div className="flex items-start justify-between gap-1">
        <p className="text-xs sm:text-sm font-sans text-gray-500 font-medium leading-snug">{title}</p>
        <div className={cn("p-1.5 sm:p-2 rounded-lg bg-gray-50 flex-shrink-0", color)}>
          <Icon size={16} />
        </div>
      </div>

      <div className="flex items-end justify-between gap-1 sm:gap-2">
        <p className="text-base sm:text-2xl font-display font-extrabold text-gray-900 leading-none truncate">
          {value}
        </p>

        {growth !== undefined && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 text-xs font-semibold font-sans px-1.5 py-0.5 rounded-full flex-shrink-0",
              isPositive
                ? "bg-green-50 text-green-700"
                : "bg-red-50 text-red-600"
            )}
          >
            {isPositive ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
            {isPositive ? "+" : ""}
            {growth}%
          </span>
        )}
      </div>

      {growth !== undefined && (
        <p className="text-xs text-gray-400 font-sans">vs mois precedent</p>
      )}
    </div>
  );
}
