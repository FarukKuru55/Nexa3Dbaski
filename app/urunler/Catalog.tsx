"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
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
    `min-h-[38px] rounded-lg border px-3.5 py-2 text-sm transition-colors ${
      active
        ? "border-accent bg-accent font-semibold text-accent-ink"
        : "border-border bg-secondary/70 text-foreground/85 hover:border-steel/60 hover:text-foreground"
    }`;

  return (
    <section className="mx-auto max-w-7xl px-4 pb-8 pt-8 md:px-8 md:pt-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-steel">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-steel" />
            Atölye Kataloğu
          </p>
          <h1 className="mt-2 text-4xl tracking-[-0.04em] sm:text-5xl md:text-6xl">Mağaza</h1>
        </div>
        <p className="text-sm tabular-nums text-muted" aria-live="polite">
          {list.length} ürün
        </p>
      </div>
      <div className="layer-rule mt-7" />

      <div className="mt-7 grid gap-3 md:grid-cols-[1fr_auto] md:items-center">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              syncUrl(e.target.value, cat);
            }}
            placeholder="Ürün ara"
            aria-label="Ürün ara"
            className="h-12 w-full rounded-lg border border-border bg-secondary pl-11 pr-11 text-base text-foreground outline-none transition-colors placeholder:text-muted focus:border-steel"
          />
          {q && (
            <button
              type="button"
              onClick={() => {
                setQ("");
                syncUrl("", cat);
              }}
              aria-label="Aramayı temizle"
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg hover:bg-card"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as Sort)}
          aria-label="Sıralama"
          className="h-12 w-full rounded-lg border border-border bg-secondary px-4 text-sm text-foreground outline-none focus:border-steel md:w-auto"
        >
          {Object.entries(sortLabels).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Kategori">
          {["Tümü", ...categories].map((c) => (
            <button
              key={c}
              type="button"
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

        <label className="flex max-w-full flex-wrap items-center gap-3 text-sm text-muted">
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
            className="z-scrubber w-36 sm:w-40"
          />
        </label>

        {filtersActive && (
          <button
            type="button"
            onClick={reset}
            className="text-sm text-muted underline decoration-line underline-offset-4 hover:text-steel"
          >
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
        <div className="steel-panel mx-auto mt-16 max-w-md rounded-xl bg-secondary p-8 text-center">
          <p className="text-xl font-medium text-foreground">Aramanızla eşleşen ürün yok</p>
          <p className="mt-2.5 text-sm leading-relaxed text-muted">
            Filtreleri gevşetmeyi deneyin. Aradığınız bir ürün yoksa özel baskı olarak üretebiliriz.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={reset}
              className="rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink hover:bg-accent-dim"
            >
              Filtreleri temizle
            </button>
            <Link
              href="/iletisim"
              className="rounded-lg border border-line px-5 py-2.5 text-sm text-foreground hover:border-steel hover:text-steel"
            >
              Teklif iste
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
