import { TrendingUp, TrendingDown, type LucideIcon } from "@/lib/icons";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: string;
  growth?: number;
  icon: LucideIcon;
  iconColor?: string;
  suffix?: string;
}

export default function StatsCard({
  title,
  value,
  growth,
  icon: Icon,
  iconColor = "text-brand-orange",
  suffix,
}: StatsCardProps) {
  const isPositive = growth !== undefined && growth >= 0;
  const isNegative = growth !== undefined && growth < 0;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div
          className={cn(
            "w-11 h-11 rounded-xl flex items-center justify-center",
            "bg-brand-orange/10"
          )}
        >
          <Icon size={22} className={iconColor} />
        </div>

        {growth !== undefined && (
          <span
            className={cn(
              "inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full",
              isPositive
                ? "bg-green-50 text-green-700"
                : "bg-red-50 text-red-600"
            )}
          >
            {isPositive ? (
              <TrendingUp size={12} />
            ) : (
              <TrendingDown size={12} />
            )}
            {isPositive ? "+" : ""}
            {growth.toFixed(1)}%
          </span>
        )}
      </div>

      {/* Value */}
      <div>
        <p className="text-xs font-medium text-gray-500 mb-1">{title}</p>
        <p className="font-display font-bold text-2xl text-gray-900 leading-none">
          {value}
          {suffix && (
            <span className="text-sm font-medium text-gray-400 ml-1">{suffix}</span>
          )}
        </p>
      </div>

      {/* Growth label */}
      {growth !== undefined && (
        <p className="text-xs text-gray-400">
          {isNegative ? "" : "+"}
          {growth.toFixed(1)}% vs mois dernier
        </p>
      )}
    </div>
  );
}
