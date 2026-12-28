"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { PackageSearch, Search, X } from "lucide-react";
import ProductCard from "@/app/components/ProductCard";
import StudioPage from "@/app/components/StudioPage";
import { categoriesOf, formatTL, matches, parsePrice, type Product } from "@/lib/products";

type Sort = "onerilen" | "artan" | "azalan" | "indirim";

const sortLabels: Record<Sort, string> = {
  onerilen: "Önerilen sıralama",
  artan: "Fiyat: düşükten yükseğe",
  azalan: "Fiyat: yüksekten düşüğe",
  indirim: "İndirimli ürünler önce",
};

export default function Catalog({ products }: { products: Product[] }) {
  const prices = products.map((p) => parsePrice(p.price));
  // Kaydırıcı 10 TL adımlı: uçlar 10'a yuvarlanır ki en pahalı ürün hep kapsansın
  const MIN = Math.floor(Math.min(...prices) / 10) * 10;
  const MAX = Math.ceil(Math.max(...prices) / 10) * 10;
  const categories = categoriesOf(products);
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const initialCat = params.get("kategori");
  const [cat, setCat] = useState<string>(
    initialCat && categories.includes(initialCat) ? initialCat : "Tümü",
  );
  const [sort, setSort] = useState<Sort>("onerilen");
  const [maxPrice, setMaxPrice] = useState(MAX);

  function syncUrl(nextQ: string, nextCat: string) {
    const sp = new URLSearchParams();
    if (nextQ.trim()) sp.set("q", nextQ.trim());
    if (nextCat !== "Tümü") sp.set("kategori", nextCat);
    const qs = sp.toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  }

  const list = useMemo(() => {
    const filtered = products.filter(
      (p) =>
        (cat === "Tümü" || p.category === cat) && parsePrice(p.price) <= maxPrice && matches(p, q),
    );
    const sorted = [...filtered];
    if (sort === "artan") sorted.sort((a, b) => parsePrice(a.price) - parsePrice(b.price));
    if (sort === "azalan") sorted.sort((a, b) => parsePrice(b.price) - parsePrice(a.price));
    if (sort === "indirim") sorted.sort((a, b) => Number(!!b.oldPrice) - Number(!!a.oldPrice));
    return sorted;
  }, [products, q, cat, sort, maxPrice]);

  const filtersActive = q.trim() !== "" || cat !== "Tümü" || maxPrice < MAX;

  function reset() {
    setQ("");
    setCat("Tümü");
    setMaxPrice(MAX);
    setSort("onerilen");
    syncUrl("", "Tümü");
  }

  return (
    <StudioPage spot="raf">
      <div className="flex items-end justify-between gap-4">
        <h1 className="page-title">Mağaza</h1>
        <p className="text-[15px] tabular-nums text-foreground/70" aria-live="polite">
          {list.length} ürün
        </p>
      </div>

      <div className="glass mt-4 p-3 sm:p-4 md:mt-6">
        <div className="grid grid-cols-2 gap-2.5 md:grid-cols-[1fr_auto] md:items-center">
          <div className="relative col-span-2 md:col-span-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-steel" />
            <input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                syncUrl(e.target.value, cat);
              }}
              placeholder="Ürün ara"
              aria-label="Ürün ara"
              className="field pl-11 pr-12"
            />
            {q && (
              <button
                type="button"
                onClick={() => {
                  setQ("");
                  syncUrl("", cat);
                }}
                aria-label="Aramayı temizle"
                className="absolute right-0.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-foreground/70 hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            aria-label="Sıralama"
            className="field col-span-2 cursor-pointer text-[15px] [&>option]:bg-secondary md:col-span-1 md:w-auto"
          >
            {Object.entries(sortLabels).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-7 gap-y-2">
          <div
            className="no-scrollbar -mx-3 flex max-w-[calc(100%+1.5rem)] gap-2 overflow-x-auto px-3 py-1 sm:mx-0 sm:max-w-none sm:flex-wrap sm:px-0"
            role="group"
            aria-label="Kategori"
          >
            {["Tümü", ...categories].map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={cat === c}
                onClick={() => {
                  setCat(c);
                  syncUrl(q, c);
                }}
                className="choice shrink-0 whitespace-nowrap px-4 text-sm font-medium"
              >
                {c}
              </button>
            ))}
          </div>

          <label className="flex min-h-[44px] w-full items-center gap-3 text-sm text-foreground/70 sm:w-auto">
            <span className="whitespace-nowrap">
              En fazla{" "}
              <span className="font-semibold tabular-nums text-foreground">
                {formatTL(maxPrice)}
              </span>
            </span>
            <input
              type="range"
              min={MIN}
              max={MAX}
              step={10}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              aria-label="En yüksek fiyat"
              className="z-scrubber min-w-0 flex-1 sm:w-44 sm:flex-none"
            />
          </label>

          {filtersActive && (
            <button
              type="button"
              onClick={reset}
              className="min-h-[44px] text-sm text-foreground/75 underline decoration-steel/70 underline-offset-4 hover:text-steel"
            >
              Filtreleri temizle
            </button>
          )}
        </div>
      </div>

      {list.length > 0 ? (
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-4 md:mt-6 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
          {list.map((p, i) => (
            <ProductCard key={p.id} product={p} priority={i < 4} />
          ))}
        </div>
      ) : (
        <div className="glass mx-auto mt-6 max-w-xl px-5 py-10 text-center md:mt-10 md:px-10">
          <span className="well mx-auto mb-5 flex h-16 w-16 items-center justify-center">
            <PackageSearch className="h-7 w-7 text-steel" strokeWidth={1.5} />
          </span>
          <p className="text-2xl font-semibold tracking-[-0.03em] text-foreground">
            Aramanızla eşleşen ürün yok
          </p>
          <p className="mt-2.5 text-[15px] leading-relaxed text-foreground/70">
            Filtreleri gevşetmeyi deneyin. Aradığınız bir ürün yoksa özel baskı olarak üretebiliriz.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={reset} className="btn btn-primary">
              Filtreleri temizle
            </button>
            <Link href="/iletisim" className="btn btn-secondary">
              Teklif iste
            </Link>
          </div>
        </div>
      )}
    </StudioPage>
  );
}
