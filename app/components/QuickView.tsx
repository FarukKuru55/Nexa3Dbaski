"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { X } from "lucide-react";
import { addToCart, closeQuickView, useStore } from "@/lib/store";
import { useDialog } from "@/lib/hooks";
import { findProduct, productImages, type Product } from "@/lib/products";
import { FavButton } from "@/app/components/ProductCard";

export default function QuickView() {
  const { quickView } = useStore();
  useDialog(!!quickView, closeQuickView);
  const product = quickView ? findProduct(quickView) : undefined;
  if (!product) return null;
  return <QuickViewPanel key={product.slug} product={product} />;
}

function QuickViewPanel({ product }: { product: Product }) {
  const images = productImages(product);
  const [idx, setIdx] = useState(0);
  const options = product.priceOptions ?? [];
  const [optIdx, setOptIdx] = useState(0);
  const option = options[optIdx];
  const price = option ? option.price : product.price;

  return (
    <div
      className="fixed inset-0 z-[65] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`${product.name} hızlı bakış`}
    >
      <div className="anim-fade absolute inset-0 bg-black/60" onClick={closeQuickView} />
      <div className="anim-pop relative grid max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-xl border border-border bg-background md:grid-cols-2">
        <button
          onClick={closeQuickView}
          aria-label="Kapat"
          className="absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-background/85 backdrop-blur hover:bg-background"
        >
          <X className="h-5 w-5" />
        </button>

        <div>
          <div className="relative aspect-square bg-secondary md:aspect-auto md:h-full md:min-h-[460px]">
            <Image
              src={images[idx]}
              alt={product.name}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 p-3 md:absolute md:bottom-3 md:left-3 md:p-0">
              {images.map((src, i) => (
                <button
                  key={src}
                  onClick={() => setIdx(i)}
                  aria-label={`Fotoğraf ${i + 1}`}
                  aria-pressed={i === idx}
                  className={`relative h-14 w-14 overflow-hidden rounded-[3px] border-2 ${
                    i === idx ? "border-accent" : "border-transparent opacity-80"
                  }`}
                >
                  <Image src={src} alt="" fill className="object-cover" sizes="56px" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4 p-6 md:p-8">
          <p className="text-sm text-muted">{product.category}</p>
          <h2 className="text-3xl leading-tight">{product.name}</h2>
          <p className="flex items-baseline gap-3">
            <span className="text-2xl font-semibold tabular-nums">{price}</span>
            {product.oldPrice && !option && (
              <span className="tabular-nums text-muted line-through">{product.oldPrice}</span>
            )}
          </p>
          <p className="line-clamp-5 font-serif text-[17px] leading-relaxed text-foreground/85">
            {product.description}
          </p>

          {options.length > 0 && (
            <div role="radiogroup" aria-label="Seçenek" className="flex gap-2">
              {options.map((o, i) => (
                <button
                  key={o.label}
                  role="radio"
                  aria-checked={i === optIdx}
                  onClick={() => setOptIdx(i)}
                  className={`flex-1 rounded-lg border px-3 py-2.5 text-left transition-colors ${
                    i === optIdx ? "border-accent bg-accent/10" : "border-border hover:border-accent/40"
                  }`}
                >
                  <span className="block text-sm text-muted">{o.label}</span>
                  <span className="block font-semibold tabular-nums">{o.price}</span>
                </button>
              ))}
            </div>
          )}

          <div className="mt-auto flex flex-col gap-3 pt-2">
            <div className="flex gap-2">
              <button
                onClick={() => addToCart(product.slug, option?.label)}
                className="h-12 flex-1 rounded-full bg-accent text-[15px] font-semibold text-accent-ink transition-colors hover:bg-accent-dim"
              >
                Sepete ekle
              </button>
              <FavButton slug={product.slug} className="!h-12 !w-12 border border-border" />
            </div>
            <Link
              href={`/urunler/${product.slug}`}
              onClick={closeQuickView}
              className="text-center text-sm text-muted underline underline-offset-4 hover:text-accent"
            >
              Ürün sayfasını aç
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
