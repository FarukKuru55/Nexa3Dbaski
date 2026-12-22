import Link from "next/link";
import { bustSizes, formatPrice } from "@/data/bust";

export default function AnnouncementBar() {
  const minPrice = Math.min(...bustSizes.map((s) => s.price));

  return (
    <div className="border-b border-border bg-secondary/80 text-[13px] text-muted">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 md:px-8">
        <p className="truncate tabular-nums">
          Kişiye özel 3D portre büst ·{" "}
          <span className="text-foreground">{formatPrice(minPrice)}’den</span> başlayan fiyatlarla
        </p>
        <Link
          href="/ozel-bust"
          className="shrink-0 text-foreground underline decoration-line underline-offset-4 transition-colors duration-150 hover:border-accent hover:text-accent"
        >
          <span className="hidden sm:inline">Ücretsiz ön değerlendirme</span>
          <span className="sm:hidden">İncele</span>
        </Link>
      </div>
    </div>
  );
}
