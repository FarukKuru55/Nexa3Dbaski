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
    <section className="mx-auto max-w-7xl px-4 pb-8 pt-10 md:px-8 md:pt-16">
      <h1 className="text-5xl md:text-7xl">Favorilerim</h1>
      <div className="layer-rule mt-8" />

      {items.length === 0 ? (
        <div className="mx-auto mt-20 flex max-w-md flex-col items-center text-center">
          <Heart className="h-10 w-10 text-muted" strokeWidth={1.2} />
          <p className="mt-5 text-2xl">Henüz favoriniz yok</p>
          <p className="mt-3 text-muted">
            Ürün kartındaki kalbe dokunarak beğendiklerinizi buraya kaydedin. Favorileriniz bu cihazda saklanır.
          </p>
          <Link
            href="/urunler"
            className="mt-7 rounded-full bg-accent px-7 py-3.5 text-sm font-semibold text-accent-ink hover:bg-accent-dim"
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
