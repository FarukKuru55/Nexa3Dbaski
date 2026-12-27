"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import ProductCard from "@/app/components/ProductCard";
import StudioPage from "@/app/components/StudioPage";
import { findProduct, type Product } from "@/lib/products";
import { useStore } from "@/lib/store";

export default function Favoriler() {
  const { favs } = useStore();
  const items = favs.map(findProduct).filter((p): p is Product => !!p);

  return (
    <StudioPage spot="raf">
      <div className="flex items-end justify-between gap-4">
        <h1 className="page-title">Favorilerim</h1>
        <p className="text-[15px] tabular-nums text-foreground/70">{items.length} ürün</p>
      </div>

      {items.length === 0 ? (
        <div className="glass mt-5 flex flex-col items-center px-5 py-12 text-center md:mt-7 md:py-20">
          <span className="well flex h-16 w-16 items-center justify-center">
            <Heart className="h-7 w-7 text-steel" strokeWidth={1.5} />
          </span>
          <p className="mt-5 text-2xl font-semibold tracking-[-0.03em] text-foreground">Henüz favoriniz yok</p>
          <p className="mt-2.5 max-w-md text-[15px] leading-relaxed text-foreground/70">
            Ürün kartındaki kalbe dokunarak beğendiklerinizi buraya kaydedin. Favorileriniz bu
            cihazda saklanır.
          </p>
          <Link
            href="/urunler"
            className="btn btn-primary mt-6"
          >
            Mağazaya git
          </Link>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:gap-4 md:mt-7 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </StudioPage>
  );
}
