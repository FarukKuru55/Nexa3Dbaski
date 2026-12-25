"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { closeSearch, useStore } from "@/lib/store";
import { useDialog } from "@/lib/hooks";
import { categories, matches, products } from "@/lib/products";

export default function SearchOverlay() {
  const { searchOpen } = useStore();
  useDialog(searchOpen, closeSearch);
  if (!searchOpen) return null;
  return <SearchPanel />;
}

function SearchPanel() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);

  const results = q.trim() ? products.filter((p) => matches(p, q)).slice(0, 6) : [];

  function go(slug: string) {
    closeSearch();
    router.push(`/urunler/${slug}`);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      if (results[active]) go(results[active].slug);
      else if (q.trim()) {
        closeSearch();
        router.push(`/urunler?q=${encodeURIComponent(q.trim())}`);
      }
    }
  }

  return (
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label="Ürün ara">
      <div className="anim-fade absolute inset-0 bg-black/60" onClick={closeSearch} />
      <div className="anim-pop steel-panel relative mx-auto mt-[8vh] w-[calc(100%-2rem)] max-w-2xl overflow-hidden rounded-xl bg-secondary shadow-[0_24px_60px_-24px_rgba(0,0,0,0.75)]">
        <div className="flex items-center gap-3 border-b border-border px-5">
          <Search className="h-5 w-5 shrink-0 text-muted" />
          <input
            autoFocus
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            placeholder="Vazo, anahtarlık, saksı…"
            aria-label="Ürün ara"
            className="h-16 flex-1 bg-transparent text-lg text-foreground outline-none placeholder:text-muted"
          />
          <button
            onClick={closeSearch}
            aria-label="Aramayı kapat"
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-foreground/[0.05]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto">
          {!q.trim() && (
            <div className="p-5">
              <p className="mb-3 text-sm text-muted">Kategoriler</p>
              <div className="flex flex-wrap gap-2">
                {categories.map((c) => (
                  <Link
                    key={c}
                    href={`/urunler?kategori=${encodeURIComponent(c)}`}
                    onClick={closeSearch}
                    className="rounded-lg border border-border px-4 py-2 text-sm transition-colors hover:border-steel/60 hover:text-foreground"
                  >
                    {c}
                  </Link>
                ))}
                <Link
                  href="/ozel-bust"
                  onClick={closeSearch}
                  className="rounded-lg border border-border px-4 py-2 text-sm transition-colors hover:border-steel/60 hover:text-foreground"
                >
                  Kişiye özel büst
                </Link>
                <Link
                  href="/ozel-tablo"
                  onClick={closeSearch}
                  className="rounded-lg border border-border px-4 py-2 text-sm transition-colors hover:border-steel/60 hover:text-foreground"
                >
                  3D Kabartma Tablo
                </Link>
              </div>
            </div>
          )}

          {q.trim() && results.length === 0 && (
            <div className="p-8 text-center">
              <p className="text-lg">“{q.trim()}” için ürün bulunamadı</p>
              <p className="mt-2 text-sm text-muted">
                Başka bir kelime deneyin ya da özel bir baskı için{" "}
                <Link href="/iletisim" onClick={closeSearch} className="text-accent underline underline-offset-4">
                  bize yazın
                </Link>
                .
              </p>
            </div>
          )}

          {results.length > 0 && (
            <ul role="listbox">
              {results.map((p, i) => (
                <li key={p.id} role="option" aria-selected={i === active}>
                  <button
                    onClick={() => go(p.slug)}
                    onMouseEnter={() => setActive(i)}
                    className={`flex w-full items-center gap-4 px-5 py-3 text-left transition-colors ${
                      i === active ? "bg-foreground/[0.05]" : ""
                    }`}
                  >
                    <span className="relative h-14 w-12 shrink-0 overflow-hidden rounded-[3px] bg-secondary">
                      <Image src={p.image} alt="" fill className="object-cover" sizes="48px" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{p.name}</span>
                      <span className="block text-sm text-muted">{p.category}</span>
                    </span>
                    <span className="font-semibold tabular-nums">{p.price}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
