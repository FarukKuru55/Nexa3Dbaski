import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { formatPrice } from "@/data/bust";
import { HUEFORGE_EXAMPLE_IMAGE, hueforgeFrames, hueforgeSizes } from "@/data/hueforge";
import HueForgeLayerStack from "@/app/components/HueForgeLayerStack";

function hasSampleImage() {
  const rel = HUEFORGE_EXAMPLE_IMAGE.replace(/^\//, "");
  return fs.existsSync(path.join(process.cwd(), "public", rel));
}

export default function HueForgePromoBand() {
  const popular = hueforgeSizes.find((s) => s.popular) ?? hueforgeSizes[0];
  const framePrice = hueforgeFrames[1]?.price ?? 75;
  const showImage = hasSampleImage();

  return (
    <section
      className="mx-auto max-w-7xl px-4 pt-6 md:px-8 md:pt-10"
      aria-label="3D Kabartma Tablo tanıtımı"
    >
      <div className="steel-panel flex flex-col gap-6 rounded-xl bg-secondary p-5 sm:p-7 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
        <div className="max-w-xl">
          <p className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-steel">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-steel" />
            Yeni Hizmet · 3D Kabartma Tablo
          </p>
          <h2 className="mt-2.5 text-2xl font-medium tracking-[-0.03em] text-foreground sm:text-3xl">
            Kendi fotoğrafından veya sevdiğin karakterden 4 renkli 3D tablo.
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-muted sm:text-[15px]">
            Dört farklı PLA filament rengi mikron kalınlığında üst üste basılır. Fotoğrafınızı
            yükleyip referans görünümü anında deneyin ya da istediğiniz konsepti yazın.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
            <p className="text-sm tabular-nums text-muted">
              <span className="font-medium text-foreground">
                {popular.label} · {formatPrice(popular.price)}
              </span>
              <span className="mx-2 text-line">·</span>
              <span>Mat Siyah Çerçeve +{formatPrice(framePrice)}</span>
            </p>
          </div>

          <div className="mt-5">
            <Link
              href="/ozel-tablo"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-accent px-6 text-[15px] font-semibold text-accent-ink transition-colors duration-150 hover:bg-accent-dim"
            >
              Tablonu Dene
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Sağ: Etkileşimli 3D Ayrışan 4 Katman Yığını */}
        <div className="flex justify-center lg:shrink-0 lg:justify-end">
          <HueForgeLayerStack hasSampleImage={showImage} />
        </div>
      </div>
    </section>
  );
}
