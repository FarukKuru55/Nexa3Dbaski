import Image from "next/image";
import Link from "next/link";
import { products, findProduct } from "@/lib/products";

const tiles = [
  { category: "Dekorasyon", cover: "modern-vanta-vazo", span: "md:row-span-2", aspect: "aspect-[4/5] md:aspect-auto md:h-full", blurb: "Vazo, saksı ve masa dekoru" },
  { category: "Kişiye Özel", cover: "plaka-anahtarlik", span: "", aspect: "aspect-[16/10]", blurb: "Adınıza, plakanıza göre basılır" },
  { category: "Aparat", cover: "rudimentpro-baget-egzersiz-aparati", span: "", aspect: "aspect-[16/10]", blurb: "Fonksiyonel aksesuarlar" },
];

export default function Collections() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 md:px-8 md:py-24">
      <h2 className="mb-8 text-3xl md:text-5xl">Koleksiyonlar</h2>
      <div className="grid gap-4 md:grid-cols-2 md:grid-rows-2">
        {tiles.map((t) => {
          const cover = findProduct(t.cover);
          const count = products.filter((p) => p.category === t.category).length;
          if (!cover) return null;
          return (
            <Link
              key={t.category}
              href={`/urunler?kategori=${encodeURIComponent(t.category)}`}
              className={`group layer-texture relative overflow-hidden rounded-[4px] bg-secondary ${t.span} ${t.aspect}`}
            >
              <Image
                src={cover.image}
                alt=""
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-4 p-5 text-white md:p-7">
                <div>
                  <h3 className="text-2xl text-white md:text-4xl">{t.category}</h3>
                  <p className="mt-1 text-sm text-white/80">{t.blurb}</p>
                </div>
                <span className="shrink-0 rounded-full bg-white px-3.5 py-1.5 text-sm font-medium text-foreground">
                  {count} ürün
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
