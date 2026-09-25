import { Hexagon, Layers } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex flex-col gap-20 px-4 pt-32 pb-20 md:px-8">
      {/* 3D ATÖLYE HAZIRLANIYOR - Ana Odak Noktası */}
      <div className="mx-auto flex flex-col items-center justify-center">
        <div className="relative mb-6 flex items-center justify-center">
          {/* Lazer Halka 1 */}
          <div className="absolute h-24 w-24 animate-[spin_3s_linear_infinite] rounded-full border-b-2 border-t-2 border-accent/30" />
          {/* Lazer Halka 2 */}
          <div className="absolute h-16 w-16 animate-[spin_2s_linear_infinite_reverse] rounded-full border-l-2 border-r-2 border-accent/80" />
          {/* Merkez 3D Küp */}
          <div className="flex h-10 w-10 animate-pulse items-center justify-center text-accent">
            <Hexagon className="h-8 w-8" strokeWidth={1.5} />
          </div>
        </div>
        <h2 className="animate-pulse font-heading text-lg tracking-[0.2em] text-accent">
          ATÖLYE HAZIRLANIYOR
        </h2>
        <div className="mt-2 flex items-center gap-2 font-mono text-[10px] text-muted">
          <Layers className="h-3 w-3" />
          <span>KATMANLAR DİLİMLENİYOR...</span>
        </div>
      </div>

      {/* Hero Skeleton (Daha Teknik Bir Görünüm) */}
      <div className="mx-auto flex w-full max-w-7xl flex-col items-center gap-10 md:flex-row md:justify-between">
        <div className="flex flex-col gap-5 w-full md:w-1/2">
          <Shimmer className="h-6 w-32 rounded-full border border-accent/20 bg-accent/5" />
          <Shimmer className="h-16 w-full max-w-[400px] rounded-lg bg-card" />
          <Shimmer className="h-16 w-3/4 max-w-[300px] rounded-lg bg-card" />
          <div className="mt-6 flex gap-4">
            <Shimmer className="h-14 w-40 rounded-xl bg-accent/20" delay="delay-150" />
            <Shimmer className="h-14 w-32 rounded-xl bg-card border border-border" delay="delay-300" />
          </div>
        </div>

        {/* Ana Ürün Görseli (Platform Simülasyonu) */}
        <div className="relative h-72 w-72 md:h-96 md:w-96 flex-shrink-0">
          <Shimmer className="h-full w-full rounded-2xl bg-card" />
          {/* Isıtıcı Tabla (Isı Efekti) */}
          <div className="absolute -bottom-4 left-4 right-4 h-2 animate-pulse rounded-full bg-accent/30 blur-md" />
        </div>
      </div>

      {/* Ürün Vitrini Skeleton */}
      <div className="mx-auto w-full max-w-7xl">
        <div className="mb-12 flex flex-col items-center gap-4">
          <Shimmer className="h-6 w-28 rounded-full border border-border bg-card" />
          <Shimmer className="h-10 w-64 rounded-lg bg-card" />
        </div>

        <div className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm"
              style={{ animationDelay: `${i * 150}ms` }}
            >
              {/* Ürün Görsel Alanı */}
              <div className="relative aspect-square w-full overflow-hidden bg-secondary">
                <Shimmer className="h-full w-full rounded-none" />
                <div className="absolute left-2 top-2 h-5 w-16 animate-pulse rounded-full bg-card/50" />
              </div>
              
              {/* Ürün Bilgi Alanı */}
              <div className="flex flex-col gap-3 p-4 md:p-5">
                <Shimmer className="h-4 w-1/3 rounded-full bg-secondary" />
                <Shimmer className="h-5 w-full rounded bg-secondary" />
                <Shimmer className="h-5 w-1/2 rounded bg-secondary" />
                <div className="mt-2 flex items-center justify-between">
                  <Shimmer className="h-6 w-20 rounded bg-secondary" delay="delay-150" />
                  <Shimmer className="h-8 w-24 rounded-lg bg-accent/20" delay="delay-150" />
                </div>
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
    <div className={`relative overflow-hidden ${className}`}>
      <div
        className={`absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/5 to-transparent ${delay}`}
      />
    </div>
  );
}