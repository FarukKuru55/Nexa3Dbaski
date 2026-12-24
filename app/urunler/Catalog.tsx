"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import ProductCard from "@/app/components/ProductCard";
import { categories, formatTL, matches, parsePrice, products } from "@/lib/products";

type Sort = "onerilen" | "artan" | "azalan" | "indirim";

const sortLabels: Record<Sort, string> = {
  onerilen: "Önerilen sıralama",
  artan: "Fiyat: düşükten yükseğe",
  azalan: "Fiyat: yüksekten düşüğe",
  indirim: "İndirimli ürünler önce",
};

const prices = products.map((p) => parsePrice(p.price));
const MIN = Math.min(...prices);
const MAX = Math.max(...prices);

export default function Catalog() {
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const initialCat = params.get("kategori");
  const [cat, setCat] = useState<string>(initialCat && categories.includes(initialCat) ? initialCat : "Tümü");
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
        (cat === "Tümü" || p.category === cat) &&
        parsePrice(p.price) <= maxPrice &&
        matches(p, q),
    );
    const sorted = [...filtered];
    if (sort === "artan") sorted.sort((a, b) => parsePrice(a.price) - parsePrice(b.price));
    if (sort === "azalan") sorted.sort((a, b) => parsePrice(b.price) - parsePrice(a.price));
    if (sort === "indirim") sorted.sort((a, b) => Number(!!b.oldPrice) - Number(!!a.oldPrice));
    return sorted;
  }, [q, cat, sort, maxPrice]);

  const filtersActive = q.trim() !== "" || cat !== "Tümü" || maxPrice < MAX;

  function reset() {
    setQ("");
    setCat("Tümü");
    setMaxPrice(MAX);
    setSort("onerilen");
    syncUrl("", "Tümü");
  }

  const chip = (active: boolean) =>
    `rounded-full border px-4 py-2 text-sm transition-colors ${
      active
        ? "border-accent bg-accent text-accent-ink font-semibold"
        : "border-border text-foreground hover:border-accent/50"
    }`;

  return (
    <section className="mx-auto max-w-7xl px-4 pb-8 pt-10 md:px-8 md:pt-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-5xl md:text-7xl">Mağaza</h1>
        <p className="text-muted" aria-live="polite">
          {list.length} ürün
        </p>
      </div>
      <div className="layer-rule mt-8" />

      <div className="mt-8 grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              syncUrl(e.target.value, cat);
            }}
            placeholder="Ürün ara"
            aria-label="Ürün ara"
            className="h-12 w-full rounded-full border border-border bg-secondary pl-12 pr-11 text-base outline-none transition-colors placeholder:text-muted focus:border-accent"
          />
          {q && (
            <button
              onClick={() => {
                setQ("");
                syncUrl("", cat);
              }}
              aria-label="Aramayı temizle"
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full hover:bg-foreground/[0.05]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as Sort)}
          aria-label="Sıralama"
          className="h-12 rounded-full border border-border bg-secondary px-5 text-sm outline-none focus:border-accent"
        >
          {Object.entries(sortLabels).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-8 gap-y-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Kategori">
          {["Tümü", ...categories].map((c) => (
            <button
              key={c}
              aria-pressed={cat === c}
              onClick={() => {
                setCat(c);
                syncUrl(q, c);
              }}
              className={chip(cat === c)}
            >
              {c}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-3 text-sm text-muted">
          <span className="whitespace-nowrap">
            En fazla <span className="font-semibold tabular-nums text-foreground">{formatTL(maxPrice)}</span>
          </span>
          <input
            type="range"
            min={MIN}
            max={MAX}
            step={10}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            aria-label="En yüksek fiyat"
            className="w-40 accent-[var(--color-accent)]"
          />
        </label>

        {filtersActive && (
          <button onClick={reset} className="text-sm text-muted underline underline-offset-4 hover:text-accent">
            Filtreleri temizle
          </button>
        )}
      </div>

      {list.length > 0 ? (
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
          {list.map((p, i) => (
            <ProductCard key={p.id} product={p} priority={i < 4} />
          ))}
        </div>
      ) : (
        <div className="mx-auto mt-20 max-w-md text-center">
          <p className="text-2xl">Aramanızla eşleşen ürün yok</p>
          <p className="mt-3 text-muted">
            Filtreleri gevşetmeyi deneyin. Aradığınız bir ürün yoksa özel baskı olarak üretebiliriz.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button onClick={reset} className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-ink hover:bg-accent-dim">
              Filtreleri temizle
            </button>
            <a href="/iletisim" className="rounded-full border border-line px-6 py-3 text-sm hover:border-accent hover:text-accent">
              Teklif iste
            </a>
          </div>
        </div>
      )}
    </section>
  );
}
