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
      className="mx-auto max-w-7xl px-8 pb-20"
    >
      <h2 className="mb-10 text-center font-heading text-4xl text-foreground md:text-5xl">
        ÖNE ÇIKAN PROJELER
      </h2>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {products.map((product, i) => (
          <motion.div
            key={product.id}
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
            className="flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-shadow hover:shadow-[0_0_0_1px_var(--color-accent)]"
          >
            <div className="relative aspect-square w-full">
              <Image
                src={product.image}
                alt={product.name}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
              />
            </div>
            <div className="flex flex-1 flex-col p-5">
              {product.category && (
                <span className="mb-2 w-fit rounded-full bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
                  {categoryLabels[product.category] ?? product.category}
                </span>
              )}
              <h3 className="text-base font-bold text-foreground">
                {product.name}
              </h3>
              <p className="mt-1 text-lg font-semibold text-accent">{product.price}</p>
              <motion.div whileHover={{ scale: 1.05 }} transition={{ type: "spring", stiffness: 300 }}>
                <Link
                  href={product.shopierLink}
                  className="mt-4 block w-full bg-accent py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-accent-dim"
                >
                  Satın Al
                </Link>
              </motion.div>
            </div>
          </motion.div>
        ))}
      </div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="mt-8 flex justify-center"
      >
        <motion.div whileHover={{ scale: 1.05 }} transition={{ type: "spring", stiffness: 300 }}>
          <Link href="/urunler" className="inline-block rounded-md bg-accent px-8 py-4 text-lg font-medium text-white transition-colors hover:bg-accent-dim">
            Tüm Kataloğu İncele
          </Link>
        </motion.div>
      </motion.div>
    </motion.section>
  );
}