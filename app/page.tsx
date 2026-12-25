import Link from "next/link";
import Hero from "@/app/components/Hero";
import HueForgePromoBand from "@/app/components/HueForgePromoBand";
import Collections from "@/app/components/Collections";
import BustBand from "@/app/components/BustBand";
import Workshop from "@/app/components/Workshop";
import ProductCard from "@/app/components/ProductCard";
import { products } from "@/lib/products";

export default function Home() {
  const shelf = products.slice(0, 8);
  return (
    <>
      <Hero />
      <HueForgePromoBand />
      <div className="mx-auto max-w-7xl px-4 pt-10 md:px-8 md:pt-14">
        <div className="layer-rule" />
      </div>
      <section className="mx-auto max-w-7xl px-4 pt-16 md:px-8 md:pt-24">
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 className="text-3xl md:text-5xl">Vitrinden seçtiklerimiz</h2>
          <Link
            href="/urunler"
            className="shrink-0 text-[15px] text-muted underline decoration-accent/60 underline-offset-4 transition-colors hover:text-accent"
          >
            Tüm ürünler ({products.length})
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
          {shelf.map((p, i) => (
            <ProductCard key={p.id} product={p} priority={i < 4} />
          ))}
        </div>
      </section>
      <Collections />
      <BustBand />
      <Workshop />
    </>
  );
}
