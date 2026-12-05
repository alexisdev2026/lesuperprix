import { cn } from "@/lib/utils";

interface SkeletonProps {
  className?: string;
}

export default function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-md bg-gray-200",
        className
      )}
    />
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-gray-100">
      <Skeleton className="h-48 w-full rounded-none" />
      <div className="p-4 space-y-2">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-5 w-1/3 mt-1" />
        <Skeleton className="h-9 w-full mt-2 rounded-xl" />
      </div>
    </div>
  );
}

export function FlashSalesSkeleton() {
  return (
    <section>
      <div className="flex items-end justify-between mb-6">
        <div>
          <Skeleton className="h-3 w-28 mb-2" />
          <Skeleton className="h-8 w-52" />
        </div>
      </div>
      {/* mobile */}
      <div className="flex gap-4 overflow-hidden lg:hidden">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="min-w-[210px] flex-shrink-0">
            <ProductCardSkeleton />
          </div>
        ))}
      </div>
      {/* desktop */}
      <div className="hidden lg:grid lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </section>
  );
}

export function CategoryGridSkeleton() {
  return (
    <section>
      <div className="mb-6">
        <Skeleton className="h-3 w-28 mb-2" />
        <Skeleton className="h-8 w-52" />
      </div>
      <div className="flex gap-3 md:gap-4 overflow-hidden">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex-shrink-0 flex flex-col items-center gap-2.5 w-24 md:w-28">
            <Skeleton className="w-full aspect-square rounded-2xl" />
            <Skeleton className="h-3 w-16" />
          </div>
        ))}
      </div>
    </section>
  );
}

export function PromoBannerSkeleton() {
  return (
    <div className="rounded-3xl overflow-hidden" style={{ minHeight: 220 }}>
      <Skeleton className="w-full h-56 md:h-64 rounded-3xl" />
    </div>
  );
}

export function CategoryRowSkeleton() {
  return (
    <section>
      <div className="flex items-end justify-between mb-5">
        <div className="flex items-center gap-3">
          <Skeleton className="w-10 h-10 rounded-xl flex-shrink-0" />
          <div>
            <Skeleton className="h-3 w-20 mb-1.5" />
            <Skeleton className="h-6 w-36" />
          </div>
        </div>
      </div>
      {/* mobile */}
      <div className="flex gap-4 overflow-hidden lg:hidden">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="min-w-[210px] flex-shrink-0">
            <ProductCardSkeleton />
          </div>
        ))}
      </div>
      {/* desktop */}
      <div className="hidden lg:grid lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
      <div className="mt-8 border-t border-gray-100" />
    </section>
  );
}
