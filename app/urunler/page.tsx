"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import products from "@/data/products.json";

const filters = ["Tümü", "Vazo", "Anahtarlık", "Numaratör", "Aparat"] as const;
type Filter = (typeof filters)[number];

export default function Urunler() {
  const [active, setActive] = useState<Filter>("Tümü");

  const filtered = active === "Tümü"
    ? products
    : products.filter((p) => p.filterTag === active);

  return (
    <section className="px-4 pt-24 pb-12 md:px-8 md:pt-32 md:pb-20">
      <div className="pointer-events-none absolute right-0 top-0 h-[300px] w-[400px] rounded-full bg-accent/5 blur-[120px]" />
      <div className="relative z-10">
        <div className="mx-auto max-w-7xl text-center">
          <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-4 py-1.5 text-xs font-medium text-accent">
            Katalog
          </span>
          <h1 className="font-heading text-5xl text-foreground md:text-6xl">
            TÜM ÜRÜNLERİMİZ
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-muted">
            Otonom üretim hattımızdan çıkan, milimetrik hassasiyete sahip tasarımlar.
          </p>
        </div>

        <div className="mx-auto mt-10 flex max-w-7xl flex-wrap items-center justify-center gap-3">
          {filters.map((filter) => (
            <button
              key={filter}
              onClick={() => setActive(filter)}
              className={`rounded-full px-5 py-2 text-sm font-medium transition-all duration-200 ${
                active === filter
                  ? "bg-accent text-white shadow-[0_0_12px_-3px_rgba(59,130,246,0.4)]"
                  : "bg-secondary text-muted hover:text-foreground hover:bg-secondary/80"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        <motion.div
          layout
          className="mx-auto mt-10 grid max-w-7xl grid-cols-2 gap-3 md:gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((product) => (
              <motion.div
                key={product.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
              >
                <Link
                  href={`/urunler/${product.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card transition-all duration-300 hover:border-accent/40 hover:shadow-[0_0_30px_-5px_rgba(59,130,246,0.15)]"
                >
                  <div className="relative aspect-square w-full overflow-hidden">
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      sizes="(max-width: 640px) 50vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-card/80 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                    
                    {/* VİTRİN: İndirim Rozeti (Resmin üstünde) */}
                    {(product as any).discountBadge && (
                      <span className="absolute top-2 left-2 z-10 rounded-md bg-red-600 px-2 py-1 text-[10px] font-bold tracking-wider text-white shadow-md">
                        {(product as any).discountBadge}
                      </span>
                    )}
                  </div>
                  
                  <div className="flex flex-1 flex-col p-3 sm:p-4 md:p-5">
                    {product.category && (
                      <span className="mb-1 w-fit rounded-full bg-accent/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-accent sm:mb-2 sm:px-3 sm:py-1 sm:text-[11px]">
                        {product.category}
                      </span>
                    )}
                    <h3 className="text-sm font-bold text-foreground group-hover:text-accent transition-colors line-clamp-2 sm:text-base">
                      {product.name}
                    </h3>
                    
                    {/* VİTRİN: Güncel ve Eski Fiyat */}
                    <div className="mt-auto pt-2 flex items-center gap-2">
                      <p className="text-base font-bold text-accent font-mono sm:text-lg">{product.price}</p>
                      {(product as any).oldPrice && (
                        <p className="text-xs font-medium text-muted-foreground line-through decoration-red-500/50">
                          {(product as any).oldPrice}
                        </p>
                      )}
                    </div>
                    
                    <span className="mt-2 block w-full rounded-lg bg-accent/10 py-2 text-center text-xs font-semibold text-accent transition-all group-hover:bg-accent group-hover:text-white sm:py-2.5 sm:text-sm">
                      İncele
                    </span>
                  </div>
                </Link> 
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {filtered.length === 0 && (
          <p className="mt-16 text-center text-muted">
            Bu kategoride henüz ürün bulunmuyor.
          </p>
        )}
      </div>
    </section>
  );
}