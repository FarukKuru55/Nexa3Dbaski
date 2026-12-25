"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import ProductCard from "@/app/components/ProductCard";
import { findProduct, type Product } from "@/lib/products";
import { useStore } from "@/lib/store";

export default function Favoriler() {
  const { favs } = useStore();
  const items = favs.map(findProduct).filter((p): p is Product => !!p);

  return (
    <section className="mx-auto max-w-7xl px-4 pb-8 pt-8 md:px-8 md:pt-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-steel">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-steel" />
            Kayıtlı Ürünler
          </p>
          <h1 className="mt-2 text-4xl tracking-[-0.04em] sm:text-5xl md:text-6xl">Favorilerim</h1>
        </div>
        <p className="text-sm tabular-nums text-muted">{items.length} ürün</p>
      </div>
      <div className="layer-rule mt-7" />

      {items.length === 0 ? (
        <div className="steel-panel mx-auto mt-16 flex max-w-md flex-col items-center rounded-xl bg-secondary p-8 text-center">
          <Heart className="h-9 w-9 text-steel" strokeWidth={1.4} />
          <p className="mt-4 text-xl font-medium text-foreground">Henüz favoriniz yok</p>
          <p className="mt-2.5 text-sm leading-relaxed text-muted">
            Ürün kartındaki kalbe dokunarak beğendiklerinizi buraya kaydedin. Favorileriniz bu
            cihazda saklanır.
          </p>
          <Link
            href="/urunler"
            className="mt-6 rounded-lg bg-accent px-6 py-3 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-dim"
          >
            Mağazaya git
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </section>
  );
}
