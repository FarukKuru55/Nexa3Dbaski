import fs from "node:fs";
import path from "node:path";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { formatPrice } from "@/data/bust";
import { HUEFORGE_EXAMPLE_IMAGE, hueforgeFrames, hueforgeSizes } from "@/data/hueforge";

function hasSampleImage() {
  const rel = HUEFORGE_EXAMPLE_IMAGE.replace(/^\//, "");
  return fs.existsSync(path.join(process.cwd(), "public", rel));
}

export default function HueForgePromoBand() {
  const popular = hueforgeSizes.find((s) => s.popular) ?? hueforgeSizes[0];
  const framePrice = hueforgeFrames[1]?.price ?? 75;
  const showImage = hasSampleImage();

  return (
    <section className="mx-auto max-w-7xl px-4 pt-10 md:px-8 md:pt-14" aria-label="3D Kabartma Tablo tanıtımı">
      <div className="flex flex-col gap-6 rounded-xl border border-border bg-secondary/70 p-5 sm:p-7 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
        <div className="max-w-2xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
            Yeni Hizmet · 3D Kabartma Tablo
          </p>
          <h2 className="mt-2 text-2xl font-medium tracking-[-0.03em] text-foreground sm:text-3xl">
            Kendi fotoğrafından veya sevdiğin karakterden 4 renkli 3D tablo.
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-muted sm:text-[15px]">
            Fotoğrafınızı yükleyip 4 renkli referans görünümünü anında deneyin ya da istediğiniz
            konsepti yazın; baskı öncesi onayınızla basalım.
          </p>
          <p className="mt-3.5 text-sm tabular-nums text-muted">
            <span className="font-medium text-foreground">
              {popular.label} · {formatPrice(popular.price)}
            </span>
            <span className="mx-2 text-line">·</span>
            <span>Çerçeve +{formatPrice(framePrice)}</span>
          </p>
        </div>

        <div className="flex flex-col items-stretch gap-4 sm:flex-row sm:items-center lg:shrink-0">
          {showImage && (
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg border border-line bg-stage p-1.5 sm:h-28 sm:w-28">
              <div className="relative h-full w-full overflow-hidden rounded-[2px] bg-[#141414]">
                <Image
                  src={HUEFORGE_EXAMPLE_IMAGE}
                  alt="4 renkli 3D kabartma tablo baskı örneği"
                  fill
                  className="object-cover"
                  sizes="112px"
                />
              </div>
            </div>
          )}

          <Link
            href="/ozel-tablo"
            className="inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-accent px-6 text-[15px] font-semibold text-accent-ink transition-colors duration-150 hover:bg-accent-dim"
          >
            Tablonu Dene
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
