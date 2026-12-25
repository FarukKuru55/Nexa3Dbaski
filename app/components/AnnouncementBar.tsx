import Link from "next/link";
import { bustSizes, formatPrice } from "@/data/bust";
import { hueforgeSizes } from "@/data/hueforge";

export default function AnnouncementBar() {
  const minBustPrice = Math.min(...bustSizes.map((s) => s.price));
  const popularTablo = hueforgeSizes.find((s) => s.popular) ?? hueforgeSizes[0];

  return (
    <div className="border-b border-border bg-secondary/80 text-xs text-muted sm:text-[13px]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 md:px-8">
        <p className="truncate tabular-nums">
          <span className="hidden sm:inline">
            Kişiye özel 3D büst ({formatPrice(minBustPrice)}’den){" "}
            <span className="mx-1 text-line">·</span>{" "}
          </span>
          3D Kabartma Tablo{" "}
          <span className="text-foreground">({formatPrice(popularTablo.price)})</span>
        </p>
        <Link
          href="/ozel-tablo"
          className="shrink-0 whitespace-nowrap text-foreground underline decoration-line underline-offset-4 transition-colors duration-150 hover:text-accent"
        >
          <span className="hidden sm:inline">3D Tabloyu Dene</span>
          <span className="sm:hidden">Tabloyu Dene</span>
        </Link>
      </div>
    </div>
  );
}
