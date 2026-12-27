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
      className={`flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background/85 text-foreground md:backdrop-blur-sm transition-colors hover:border-line hover:bg-secondary ${className}`}
    >
      <Heart className={`h-4 w-4 ${active ? "fill-steel text-steel" : ""}`} />
    </button>
  );
}

function canDesktopTilt(e: React.PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse") return false;
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return false;
  return true;
}

function onCardMove(e: React.PointerEvent<HTMLElement>) {
  if (!canDesktopTilt(e)) return;
  const r = e.currentTarget.getBoundingClientRect();
  const nx = (e.clientX - r.left) / r.width;
  const ny = (e.clientY - r.top) / r.height;
  const rx = (-(ny - 0.5) * 8).toFixed(2); // ±4°
  const ry = ((nx - 0.5) * 8).toFixed(2); // ±4°
  e.currentTarget.style.setProperty("--rx", `${rx}deg`);
  e.currentTarget.style.setProperty("--ry", `${ry}deg`);
  e.currentTarget.style.setProperty("--sx", `${(nx * 100).toFixed(1)}%`);
  e.currentTarget.style.setProperty("--sy", `${(ny * 100).toFixed(1)}%`);
}

function onCardLeave(e: React.PointerEvent<HTMLElement>) {
  e.currentTarget.style.setProperty("--rx", "0deg");
  e.currentTarget.style.setProperty("--ry", "0deg");
}

export default function ProductCard({
  product,
  priority = false,
  featured = false,
}: {
  product: Product;
  priority?: boolean;
  featured?: boolean;
}) {
  const [added, setAdded] = useState(false);
  const hasOptions = !!product.priceOptions?.length;
  const secondImage =
    product.images && product.images.length > 1 ? product.images[1] : undefined;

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
      <div className="[perspective:1000px]">
        <div
          onPointerMove={onCardMove}
          onPointerLeave={onCardLeave}
          style={{
            transform: "rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))",
          }}
          className={`steel-panel layer-texture relative overflow-hidden rounded-xl bg-secondary shadow-[0_18px_38px_-26px_rgba(0,0,0,0.9)] transition-transform duration-200 ease-out md:will-change-transform ${
            featured ? "aspect-[4/3] sm:aspect-[16/11]" : "aspect-[5/6]"
          }`}
        >
          {/* Masaüstü metalik kenar parıltısı */}
          <div
            aria-hidden="true"
            className="steel-sheen pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-200 md:group-hover:opacity-100"
          />

          <Link
            href={`/urunler/${product.slug}`}
            className="absolute inset-0"
            aria-label={product.name}
          >
            <Image
              src={product.image}
              alt={product.name}
              fill
              preload={priority}
              className={`object-cover transition-all duration-500 ease-out ${
                secondImage
                  ? "md:group-hover:opacity-0"
                  : "group-hover:scale-[1.03]"
              }`}
              sizes={
                featured
                  ? "(max-width: 640px) 100vw, 50vw"
                  : "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              }
            />
            {secondImage && (
              <Image
                src={secondImage}
                alt=""
                aria-hidden="true"
                fill
                className="object-cover opacity-0 transition-opacity duration-500 ease-out md:group-hover:opacity-100"
                sizes={
                  featured
                    ? "(max-width: 640px) 100vw, 50vw"
                    : "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                }
              />
            )}
          </Link>

          {product.discountBadge && (
            <span className="pointer-events-none absolute left-3 top-3 z-20 rounded-md bg-accent px-2.5 py-1 text-[11px] font-semibold tabular-nums text-accent-ink">
              {product.discountBadge.replace("İndirim", "indirim")}
            </span>
          )}
          <FavButton slug={product.slug} className="absolute right-3 top-3 z-20" />

          <div className="absolute inset-x-3 bottom-3 z-20 flex gap-2 transition-all duration-200 md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100">
            <button
              type="button"
              onClick={handleAdd}
              className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-accent text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-dim"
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
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-background/85 text-foreground md:backdrop-blur-sm transition-colors hover:border-line hover:bg-secondary"
            >
              <Eye className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-3.5 flex flex-1 flex-col">
        <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.12em] text-muted">
          <span>{product.category}</span>
          {secondImage && <span className="hidden text-steel md:inline">2 Açı</span>}
        </div>
        <h3
          className={`mt-1 line-clamp-2 font-medium leading-snug tracking-[-0.02em] text-foreground ${
            featured ? "text-lg sm:text-xl" : "text-[16px] sm:text-[17px]"
          }`}
        >
          <Link href={`/urunler/${product.slug}`} className="transition-colors hover:text-steel">
            {product.name}
          </Link>
        </h3>
        <p className="mt-auto flex items-baseline gap-2 pt-2">
          <span className="text-[17px] font-semibold tabular-nums text-foreground">
            {product.price}
          </span>
          {product.oldPrice && (
            <span className="text-sm tabular-nums text-muted line-through">
              {product.oldPrice}
            </span>
          )}
        </p>
      </div>
    </article>
  );
}
