import Image from "next/image";
import Link from "next/link";
import products from "@/data/products.json";

export default function Urunler() {
  return (
    <section className="px-8 pt-32 pb-20">
      <h1 className="mb-4 text-center font-heading text-5xl text-foreground">
        TÜM ÜRÜNLERİMİZ
      </h1>
      <p className="text-center text-lg text-muted">
        Otonom üretim hattımızdan çıkan yüksek hassasiyetli tasarımlar.
      </p>
      <div className="mx-auto mt-12 grid max-w-7xl grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => (
          <Link
            key={product.id}
            href={`/urunler/${product.slug}`}
            className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-shadow hover:shadow-[0_0_0_1px_var(--color-accent)]"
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
                  {product.category}
                </span>
              )}
              <h3 className="text-base font-bold text-foreground group-hover:text-accent transition-colors">
                {product.name}
              </h3>
              <p className="mt-1 text-lg font-semibold text-accent">{product.price}</p>
              <span className="mt-4 block w-full bg-accent py-3 text-center text-sm font-semibold text-white transition-colors group-hover:bg-accent-dim">
                Detayları Gör
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}