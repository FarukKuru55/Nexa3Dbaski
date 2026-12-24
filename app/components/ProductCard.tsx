"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Eye, Heart, Plus, Check } from "lucide-react";
import type { Product } from "@/lib/products";
import { addToCart, openQuickView, toggleFav, useStore } from "@/lib/store";

export function FavButton({ slug, className = "" }: { slug: string; className?: string }) {
  const { favs } = useStore();
  const active = favs.includes(slug);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFav(slug);
      }}
      aria-pressed={active}
      aria-label={active ? "Favorilerden çıkar" : "Favorilere ekle"}
      className={`flex h-10 w-10 items-center justify-center rounded-full bg-background/80 text-foreground backdrop-blur transition-colors hover:bg-background ${className}`}
    >
      <Heart className={`h-[18px] w-[18px] ${active ? "fill-accent text-accent" : ""}`} />
    </button>
  );
}

function tilt(e: React.PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse") return;
  const r = e.currentTarget.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5;
  const y = (e.clientY - r.top) / r.height - 0.5;
  e.currentTarget.style.setProperty("--rx", `${(-y * 6).toFixed(2)}deg`);
  e.currentTarget.style.setProperty("--ry", `${(x * 6).toFixed(2)}deg`);
}
function untilt(e: React.PointerEvent<HTMLElement>) {
  e.currentTarget.style.setProperty("--rx", "0deg");
  e.currentTarget.style.setProperty("--ry", "0deg");
}

export default function ProductCard({
  product,
  priority = false,
}: {
  product: Product;
  priority?: boolean;
}) {
  const [added, setAdded] = useState(false);
  const hasOptions = !!product.priceOptions?.length;

  function handleAdd(e: React.MouseEvent) {
    e.preventDefault();
    if (hasOptions) {
      openQuickView(product.slug);
      return;
    }
    addToCart(product.slug);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  }

  return (
    <article className="group relative flex flex-col">
      <div className="[perspective:900px]">
      <div
        onPointerMove={tilt}
        onPointerLeave={untilt}
        style={{ transform: "rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg))" }}
        className="layer-texture relative aspect-[5/6] overflow-hidden rounded-[4px] bg-secondary shadow-[0_14px_32px_-22px_rgba(20,20,19,0.35)] transition-transform duration-200 ease-out will-change-transform">
        <Link
          href={`/urunler/${product.slug}`}
          className="absolute inset-0"
          aria-label={product.name}
        >
          <Image
            src={product.image}
            alt={product.name}
            fill
            priority={priority}
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        </Link>

        {product.discountBadge && (
          <span className="pointer-events-none absolute left-3 top-3 z-10 rounded-full bg-foreground px-2.5 py-1 text-xs font-semibold text-background">
            {product.discountBadge.replace("İndirim", "indirim")}
          </span>
        )}
        <FavButton slug={product.slug} className="absolute right-3 top-3 z-10" />

        <div className="absolute inset-x-3 bottom-3 z-10 flex gap-2 transition-all duration-300 md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100">
          <button
            type="button"
            onClick={handleAdd}
            className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-accent text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-dim"
          >
            {added ? (
              <>
                <Check className="h-4 w-4" /> Eklendi
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" /> {hasOptions ? "Seçenekler" : "Sepete ekle"}
              </>
            )}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              openQuickView(product.slug);
            }}
            aria-label={`${product.name} hızlı bak`}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-background/85 text-foreground backdrop-blur transition-colors hover:bg-background"
          >
            <Eye className="h-[18px] w-[18px]" />
          </button>
        </div>
      </div>
      </div>

      <div className="mt-3.5 flex flex-1 flex-col">
        <p className="text-[13px] text-muted">{product.category}</p>
        <h3 className="mt-0.5 line-clamp-2 text-[17px] font-medium leading-snug tracking-[-0.015em] text-foreground">
          <Link href={`/urunler/${product.slug}`} className="transition-colors hover:text-accent">
            {product.name}
          </Link>
        </h3>
        <p className="mt-auto flex items-baseline gap-2 pt-2">
          <span className="text-[17px] font-semibold tabular-nums text-foreground">{product.price}</span>
          {product.oldPrice && (
            <span className="text-sm tabular-nums text-muted line-through">{product.oldPrice}</span>
          )}
        </p>
      </div>
    </article>
  );
}
