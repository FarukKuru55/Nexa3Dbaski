import Image from "next/image";
import Link from "next/link";
import products from "@/data/products.json";

export default function Urunler() {
  return (
    <section className="px-8 pt-32 pb-20">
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
        <div className="mx-auto mt-14 grid max-w-7xl grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <Link
              key={product.id}
              href={`/urunler/${product.slug}`}
              className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-all duration-300 hover:border-accent/40 hover:shadow-[0_0_30px_-5px_rgba(59,130,246,0.15)]"
            >
              <div className="relative aspect-square w-full overflow-hidden">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-card/80 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              </div>
              <div className="flex flex-1 flex-col p-5">
                {product.category && (
                  <span className="mb-2 w-fit rounded-full bg-accent/10 px-3 py-1 text-[11px] font-medium uppercase tracking-wider text-accent">
                    {product.category}
                  </span>
                )}
                <h3 className="text-base font-bold text-foreground group-hover:text-accent transition-colors line-clamp-2">
                  {product.name}
                </h3>
                <p className="mt-auto pt-3 text-lg font-bold text-accent">{product.price}</p>
                <span className="mt-3 block w-full rounded-lg bg-accent/10 py-2.5 text-center text-sm font-semibold text-accent transition-all group-hover:bg-accent group-hover:text-white">
                  İncele
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}