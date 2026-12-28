import Link from "next/link";
import { bustSizes, formatPrice } from "@/data/bust";
import { hueforgeSizes } from "@/data/hueforge";

export default function AnnouncementBar() {
  const minBustPrice = Math.min(...bustSizes.map((s) => s.price));
  const popularTablo = hueforgeSizes.find((s) => s.popular) ?? hueforgeSizes[0];

  return (
    <div className="tema-koyu bg-background text-xs sm:text-[13px]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 md:px-8">
        <p className="flex min-w-0 items-center gap-2 truncate tabular-nums">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 shrink-0 rounded-full bg-sand"
          />
          <span className="truncate">
            <span className="hidden sm:inline">
              Kişiye özel 3D büst ({formatPrice(minBustPrice)}’den){" "}
              <span className="mx-1.5 text-line">/</span>{" "}
            </span>
            4 renkli 3D kabartma tablo{" "}
            <span className="font-medium text-foreground">
              {formatPrice(popularTablo.price)}
            </span>
          </span>
        </p>
        <Link
          href="/ozel-tablo"
          className="shrink-0 whitespace-nowrap text-foreground underline decoration-sand/70 underline-offset-4 transition-colors duration-150 hover:text-sand"
        >
          <span className="hidden sm:inline">3D tabloyu deneyin</span>
          <span className="sm:hidden">Tabloyu deneyin</span>
        </Link>
      </div>
    </div>
  );
}
