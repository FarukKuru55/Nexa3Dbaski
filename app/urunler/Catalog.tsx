"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, PackageSearch, Search, X } from "lucide-react";
import ProductCard from "@/app/components/ProductCard";
import StudioPage from "@/app/components/StudioPage";
import { bustSizes, formatPrice } from "@/data/bust";
import { HUEFORGE_EXAMPLE_IMAGE, hueforgeSizes } from "@/data/hueforge";
import { categoriesOf, matches, parsePrice, type Product } from "@/lib/products";

type Sort = "onerilen" | "artan" | "azalan" | "indirim";

const sortLabels: Record<Sort, string> = {
  onerilen: "Önerilen",
  artan: "Ucuzdan pahalıya",
  azalan: "Pahalıdan ucuza",
  indirim: "Önce indirimliler",
};

const ALL = "Tümü";
const from = (prices: number[]) => `${formatPrice(Math.min(...prices))}’den başlayan`;

/** Süzgeçler adres çubuğunda durur; paylaşılan ya da menüden gelen bağlantı aynı listeyi açar. */
function setFilter(q: string, cat: string) {
  const sp = new URLSearchParams();
  if (q.trim()) sp.set("q", q);
  if (cat !== ALL) sp.set("kategori", cat);
  const qs = sp.toString();
  window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
}

export default function Catalog({ products }: { products: Product[] }) {
  const params = useSearchParams();
  return <CatalogView products={products} q={params.get("q") ?? ""} category={params.get("kategori")} />;
}

/** Adres parametreleri okunmadan önce de aynı yerleşim çizilir; sayfa açılırken yer değiştirmez. */
export function CatalogView({
  products,
  q = "",
  category = null,
}: {
  products: Product[];
  q?: string;
  category?: string | null;
}) {
  const categories = categoriesOf(products);
  const cat = category && categories.includes(category) ? category : ALL;
  const [sort, setSort] = useState<Sort>("onerilen");

  const list = useMemo(() => {
    const found = products.filter((p) => (cat === ALL || p.category === cat) && matches(p, q));
    if (sort === "artan") found.sort((a, b) => parsePrice(a.price) - parsePrice(b.price));
    if (sort === "azalan") found.sort((a, b) => parsePrice(b.price) - parsePrice(a.price));
    if (sort === "indirim") found.sort((a, b) => Number(!!b.oldPrice) - Number(!!a.oldPrice));
    return found;
  }, [products, q, cat, sort]);

  const filtersActive = q.trim() !== "" || cat !== ALL;

  return (
    <StudioPage spot="raf">
      <h1 className="page-title">Mağaza</h1>

      {!filtersActive && <Featured />}

      {/* Tek satır: sıralama, kategoriler, geniş ekranda arama */}
      <div className="mt-5 flex items-center gap-2 md:mt-8 md:gap-3">
        <div
          className="no-scrollbar -mx-4 flex min-w-0 flex-1 gap-2 overflow-x-auto px-4 py-1 md:mx-0 md:px-0.5"
          role="group"
          aria-label="Ürünleri süzün"
        >
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            aria-label="Sıralama"
            className="field min-h-[44px] w-auto shrink-0 cursor-pointer rounded-xl py-0 pl-3.5 pr-2 text-sm font-medium [&>option]:bg-card"
          >
            {Object.entries(sortLabels).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
          {q.trim() && (
            <button
              type="button"
              onClick={() => setFilter("", cat)}
              aria-label={`“${q.trim()}” aramasını kaldırın`}
              className="choice flex shrink-0 items-center gap-2 whitespace-nowrap px-4 text-sm font-medium lg:hidden"
            >
              “{q.trim()}”
              <X className="h-4 w-4 text-sand" />
            </button>
          )}
          {[ALL, ...categories].map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={cat === c}
              onClick={() => setFilter(q, c)}
              className="choice shrink-0 whitespace-nowrap px-4 text-sm font-medium"
            >
              {c}
            </button>
          ))}
        </div>

        <div className="relative hidden w-60 shrink-0 lg:block">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sand" />
          <input
            value={q}
            onChange={(e) => setFilter(e.target.value, cat)}
            placeholder="Mağazada arayın"
            aria-label="Mağazada arayın"
            className="field min-h-[44px] rounded-xl py-0 pl-10 pr-11 text-sm"
          />
          {q && (
            <button
              type="button"
              onClick={() => setFilter("", cat)}
              aria-label="Aramayı temizleyin"
              className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center rounded-lg text-foreground/70 hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <p className="hidden shrink-0 text-sm tabular-nums text-foreground/70 md:block" aria-live="polite">
          {list.length} ürün
        </p>
      </div>

      {list.length > 0 ? (
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:gap-4 md:mt-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
          {list.map((p, i) => (
            <ProductCard key={p.id} product={p} priority={i < 2} />
          ))}
        </div>
      ) : (
        <div className="glass mx-auto mt-6 max-w-xl px-5 py-10 text-center md:mt-10 md:px-10">
          <span className="well mx-auto mb-5 flex h-16 w-16 items-center justify-center">
            <PackageSearch className="h-7 w-7 text-sand" strokeWidth={1.5} />
          </span>
          <p className="text-2xl font-semibold tracking-[-0.03em] text-foreground">
            Aramanızla eşleşen ürün yok
          </p>
          <p className="mt-2.5 text-[15px] leading-relaxed text-foreground/70">
            Başka bir kelime deneyin. Aradığınız ürün rafta yoksa sizin için özel olarak basabiliriz.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => setFilter("", ALL)} className="btn btn-primary">
              Tüm ürünleri gösterin
            </button>
            <Link href="/iletisim" className="btn btn-secondary">
              Teklif isteyin
            </Link>
          </div>
        </div>
      )}
    </StudioPage>
  );
}

/** Kişiye özel iki iş, rafın üstünde. Telefonda yan yana iki küçük kart. */
function Featured() {
  const items = [
    {
      href: "/ozel-bust",
      theme: "tema-kil studio-stage",
      title: "Kişiye özel büst",
      text: "Sevdiğinizin fotoğrafından, elde tutulan bir portre.",
      price: from(bustSizes.map((s) => s.price)),
      image: "/images/home/bust-studyo.webp",
      alt: "Krem renkli kişiye özel 3D portre büst",
      fit: "object-contain object-bottom pt-2 md:pt-3",
      frame: "",
    },
    {
      href: "/ozel-tablo",
      theme: "glass",
      title: "Kabartma tablo",
      text: "Fotoğrafınız dört renk katmanıyla duvarınızda.",
      price: from(hueforgeSizes.map((s) => s.price)),
      image: HUEFORGE_EXAMPLE_IMAGE,
      alt: "Dört renkli kabartma portre, örnek tasarım",
      fit: "object-cover",
      frame: "m-2.5 overflow-hidden rounded-lg md:m-4",
    },
  ];
  return (
    <section aria-label="Kişiye özel" className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-4 md:mt-6 lg:gap-5">
      {items.map((it) => (
        <Link
          key={it.href}
          href={it.href}
          className={`${it.theme} group flex flex-col overflow-hidden rounded-2xl text-foreground shadow-[0_26px_44px_-32px_rgb(var(--shade)/0.8)] md:h-60 md:flex-row-reverse lg:h-64`}
        >
          <span className={`relative block aspect-[5/4] md:aspect-square md:h-auto md:shrink-0 ${it.frame}`}>
            <Image
              src={it.image}
              alt={it.alt}
              fill
              preload
              sizes="(max-width: 767px) 50vw, 260px"
              className={it.fit}
            />
          </span>
          <span className="flex flex-1 flex-col p-3 pt-2.5 md:justify-center md:p-6 lg:p-8">
            <span className="text-[17px] font-semibold leading-tight tracking-[-0.03em] md:text-2xl lg:text-[1.75rem]">
              {it.title}
            </span>
            <span className="mt-2 hidden text-[15px] leading-relaxed text-foreground/85 md:block">{it.text}</span>
            <span className="mt-1 flex items-center justify-between gap-2 text-sm font-medium tabular-nums text-sand md:mt-4 md:justify-start md:text-base">
              {it.price}
              <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
            </span>
          </span>
        </Link>
      ))}
    </section>
  );
}
