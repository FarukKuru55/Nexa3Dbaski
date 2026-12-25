import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Hero from "@/app/components/Hero";
import HueForgePromoBand from "@/app/components/HueForgePromoBand";
import Collections from "@/app/components/Collections";
import BustBand from "@/app/components/BustBand";
import Workshop from "@/app/components/Workshop";
import ZAxisRail from "@/app/components/ZAxisRail";
import ProductCard from "@/app/components/ProductCard";
import { products } from "@/lib/products";

export default function Home() {
  const featured = products.slice(0, 2);
  const shelf = products.slice(2, 8);

  return (
    <>
      <ZAxisRail />
      <Hero />
      <HueForgePromoBand />

      <div className="mx-auto max-w-7xl px-4 pt-10 md:px-8 md:pt-14">
        <div className="layer-rule" />
      </div>

      <section className="mx-auto max-w-7xl px-4 pt-14 md:px-8 md:pt-20">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
              Atölye Kataloğu
            </p>
            <h2 className="mt-2 text-3xl tracking-[-0.03em] md:text-5xl">
              Vitrinden seçtiklerimiz
            </h2>
          </div>
          <Link
            href="/urunler"
            className="inline-flex shrink-0 items-center gap-1.5 text-[15px] text-foreground underline decoration-steel/70 underline-offset-4 transition-colors hover:text-steel"
          >
            <span>Tüm ürünler ({products.length})</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Üst editoryal vurgu sırası (2 geniş ürün kartı) */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:gap-8">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} priority featured />
          ))}
        </div>

        {/* Devam kataloğu (dengeli 2/3 sütun ızgara) */}
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:gap-x-6">
          {shelf.map((p, i) => (
            <ProductCard key={p.id} product={p} priority={i < 2} />
          ))}
        </div>
      </section>

      <Collections />
      <BustBand />
      <Workshop />
    </>
  );
}
