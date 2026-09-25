"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import products from "@/data/products.json";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
};

const categoryLabels: Record<string, string> = {
  Dekorasyon: "Dekorasyon",
  "Kişiye Özel": "Kişiye Özel",
  Aksesuar: "Aksesuar",
};

export default function FeaturedProducts() {
  return (
    <motion.section
      id="products"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
      variants={{
        hidden: { opacity: 0, y: 40 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
      }}
      className="mx-auto max-w-7xl px-4 pb-16 md:px-8 md:pb-24"
    >
      <div className="mb-12 text-center">
        <motion.span
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="mb-3 inline-block rounded-full border border-accent/30 bg-accent/10 px-4 py-1 text-xs font-medium uppercase tracking-wider text-accent"
        >
          Katalog
        </motion.span>
        <motion.h2
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="font-heading text-4xl text-foreground md:text-5xl"
        >
          ÖNE ÇIKAN PROJELER
        </motion.h2>
        <motion.p
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mx-auto mt-3 max-w-lg text-muted"
        >
          Otonom üretim hattımızdan çıkan, milimetrik hassasiyete sahip tasarımlar.
        </motion.p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 md:gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
        {products.map((product, i) => (
          <motion.div
            key={product.id}
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
            className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:border-accent/40 hover:shadow-[0_0_40px_-5px_rgba(59,130,246,0.2)] hover:-translate-y-1"
          >
            <div className="relative aspect-square w-full overflow-hidden">
              <Image
                src={product.image}
                alt={product.name}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                sizes="(max-width: 640px) 50vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-card/70 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            </div>
            <div className="flex flex-1 flex-col p-3 sm:p-4 md:p-5">
  {product.category && (
    <span className="mb-1 w-fit rounded-full bg-blue-500/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-blue-400 sm:mb-2 sm:px-3 sm:py-1 sm:text-[11px]">
      {categoryLabels[product.category] ?? product.category}
    </span>
  )}
  <h3 className="text-base font-semibold text-foreground group-hover:text-accent transition-colors line-clamp-2 sm:text-lg">
    {product.name}
  </h3>
  
  {/* YENİ: İndirim Rozeti ve Yan Yana Fiyatlar */}
  <div className="mt-auto pt-2 flex flex-col gap-1">
    {(product as any).discountBadge && (
      <span className="w-fit rounded-md bg-red-500/10 px-2 py-0.5 text-[10px] font-bold tracking-wide text-red-500">
        {(product as any).discountBadge}
      </span>
    )}
    
    <div className="flex items-center gap-2">
      <p className="text-lg font-bold text-accent font-mono sm:text-xl">{product.price}</p>
      {(product as any).oldPrice && (
        <p className="text-xs font-medium text-muted-foreground line-through decoration-red-500/50 sm:text-sm">
          {(product as any).oldPrice}
        </p>
      )}
    </div>
  </div>

  <Link
    href={`/urunler/${product.slug}`}
    className="mt-3 block w-full rounded-full bg-accent/10 py-2 text-center text-sm font-semibold text-accent transition-all group-hover:bg-accent group-hover:text-white sm:py-2.5 sm:text-base"
  >
    İncele
  </Link>
</div>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="mt-10 flex justify-center"
      >
        <Link
          href="/urunler"
          className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-8 py-4 text-lg font-medium text-foreground transition-all hover:border-accent/50 hover:shadow-[0_0_20px_-5px_rgba(59,130,246,0.2)] hover:-translate-y-1 active:translate-y-0"
        >
          Tüm Kataloğu İncele
        </Link>
      </motion.div>
    </motion.section>
  );
}