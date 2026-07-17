export default function Loading() {
  return (
    <div className="flex flex-col gap-16 px-8 pt-32 pb-20">
      {/* Hero Skeleton */}
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-10 md:flex-row md:justify-between">
        <div className="flex flex-col gap-4">
          <Shimmer className="h-5 w-32 rounded-full" />
          <Shimmer className="h-16 w-96 rounded-lg" />
          <Shimmer className="h-16 w-80 rounded-lg" />
          <Shimmer className="h-6 w-72 rounded" delay="delay-150" />
          <div className="mt-4 flex gap-4">
            <Shimmer className="h-14 w-48 rounded-lg" delay="delay-300" />
            <Shimmer className="h-14 w-36 rounded-lg" delay="delay-300" />
          </div>
        </div>

        <div className="relative h-80 w-80">
          <Shimmer className="h-full w-full rounded-2xl" />
          {/* köşe vurgusu - endüstriyel dokunuş */}
          <div className="absolute -bottom-2 -right-2 h-full w-full rounded-2xl border border-primary/20" />
        </div>
      </div>

      {/* Ürün Grid Skeleton */}
      <div className="mx-auto w-full max-w-7xl">
        <div className="mb-10 flex flex-col items-center gap-3">
          <Shimmer className="h-5 w-24 rounded-full" />
          <Shimmer className="h-10 w-72 rounded-lg" />
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-shadow hover:shadow-lg"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="relative aspect-square w-full overflow-hidden bg-secondary">
                <Shimmer className="h-full w-full rounded-none" />
              </div>
              <div className="flex flex-col gap-2 p-5">
                <Shimmer className="h-4 w-16 rounded-full" />
                <Shimmer className="h-5 w-40 rounded" />
                <Shimmer className="h-5 w-16 rounded" />
                <Shimmer className="mt-auto h-10 w-full rounded-lg" delay="delay-150" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Shimmer({
  className,
  delay = "",
}: {
  className?: string;
  delay?: string;
}) {
  return (
    <div className={`relative overflow-hidden bg-secondary ${className}`}>
      <div
        className={`absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-card/40 to-transparent ${delay}`}
      />
    </div>
  );
}