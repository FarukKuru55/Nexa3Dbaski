"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Plus } from "lucide-react";
import { categoriesOf, type Product } from "@/lib/products";
import { addToCart, openQuickView } from "@/lib/store";

/** Açılışta ortada duran ürün: iki yanı da dolu görünsün. */
const START = 6;

export default function ProductRail({ products }: { products: Product[] }) {
  const last = products.length - 1;
  const start = Math.min(START, last);
  const trackRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(start);
  const dragged = useRef(false);

  const slots = () => Array.from(trackRef.current?.children ?? []) as HTMLElement[];

  const goTo = useCallback((i: number, behavior: ScrollBehavior = "smooth") => {
    const track = trackRef.current;
    const el = track?.children[Math.max(0, Math.min(last, i))] as
      | HTMLElement
      | undefined;
    if (!track || !el) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollTo({
      left: el.offsetLeft + el.offsetWidth / 2 - track.clientWidth / 2,
      behavior: calm ? "instant" : behavior,
    });
  }, [last]);

  // Kartların açısı kaydırma konumundan hesaplanır; React yeniden çizimi yalnızca ortadaki kart değişince olur
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let raf = 0;
    const paint = () => {
      raf = 0;
      const items = slots();
      const mid = track.scrollLeft + track.clientWidth / 2;
      const step = items.length > 1 ? items[1].offsetLeft - items[0].offsetLeft : 1;
      let best = 0;
      let bestD = Infinity;
      items.forEach((el, i) => {
        const d = (el.offsetLeft + el.offsetWidth / 2 - mid) / step;
        const a = Math.abs(d);
        if (a < bestD) {
          bestD = a;
          best = i;
        }
        // Ortadaki kart öne çıkar; yanlar açılanıp sahnenin derinliğine dizilir (duruş açısı, hareket değil)
        const near = Math.max(-1, Math.min(1, d));
        const lift = 1 - Math.min(1, a);
        const card = el.firstElementChild as HTMLElement;
        el.style.zIndex = String(50 - Math.round(a * 8));
        card.style.setProperty("--off", Math.min(1, a).toFixed(3));
        card.style.transform = `perspective(1000px) translateX(${(-near * 24 - (d - near) * 46).toFixed(2)}%) translateZ(${(lift * 70 - Math.min(a, 4) * 90).toFixed(1)}px) rotateY(${(-near * 46).toFixed(2)}deg) scale(${(0.94 + lift * 0.06).toFixed(3)})`;
      });
      setActive(best);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };
    goTo(start, "instant");
    paint();
    track.addEventListener("scroll", schedule, { passive: true });
    const ro = new ResizeObserver(schedule);
    ro.observe(track);
    return () => {
      cancelAnimationFrame(raf);
      track.removeEventListener("scroll", schedule);
      ro.disconnect();
    };
  }, [goTo, start]);

  // Fareyle sürükleme. Dokunmatikte tarayıcının kendi kaydırması çalışır, dikey kaydırma hiç engellenmez.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let startX = 0;
    let startLeft = 0;
    let velocity = 0;
    let lastX = 0;
    let down = false;
    let settle: ReturnType<typeof setTimeout> | undefined;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      clearTimeout(settle);
      down = true;
      dragged.current = false;
      startX = lastX = e.clientX;
      startLeft = track.scrollLeft;
      velocity = 0;
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (!dragged.current && Math.abs(dx) < 6) return;
      dragged.current = true;
      track.style.scrollSnapType = "none";
      velocity = velocity * 0.6 + (e.clientX - lastX) * 0.4;
      lastX = e.clientX;
      track.scrollLeft = startLeft - dx;
    };
    const onUp = () => {
      if (!down) return;
      down = false;
      if (!dragged.current) return;
      const mid = track.scrollLeft + track.clientWidth / 2 - velocity * 14;
      const items = slots();
      let best = 0;
      items.forEach((el, i) => {
        const c = (n: HTMLElement) => Math.abs(n.offsetLeft + n.offsetWidth / 2 - mid);
        if (c(el) < c(items[best])) best = i;
      });
      goTo(best);
      settle = setTimeout(() => {
        track.style.scrollSnapType = "";
        dragged.current = false;
      }, 600);
    };
    track.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      clearTimeout(settle);
      track.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [goTo]);

  const arrow =
    "hidden h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-line bg-background/50 text-foreground transition-colors duration-150 hover:border-steel hover:text-steel disabled:opacity-30 disabled:hover:border-line disabled:hover:text-foreground sm:flex";
  const buy =
    "inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-lg bg-accent px-3 text-[15px] font-semibold text-accent-ink transition-colors duration-150 hover:bg-accent-dim";

  const current = products[Math.min(active, last)];

  return (
    <section
      data-studio="raf"
      aria-label="Mağazadan ürünler"
      className="overflow-hidden pb-10 pt-12 md:py-12"
    >
      <div className="mx-auto flex max-w-[84rem] items-end justify-between gap-4 px-4 md:px-8 lg:px-10">
        <h2 className="max-w-[12ch] text-[clamp(2.35rem,11.4vw,3.4rem)] font-semibold leading-[0.94] tracking-[-0.045em] md:max-w-none lg:text-[clamp(3rem,4.6vw,5.25rem)]">
          Rafta hazır olanlar.
        </h2>
        <Link
          href="/urunler"
          className="hidden min-h-[48px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-line bg-background/50 px-6 text-[15px] font-medium transition-colors duration-150 hover:border-steel hover:text-steel md:inline-flex"
        >
          Tüm Mağazayı Gör
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="relative mt-2">
        {/* Slotların durduğu ışıklı tabla */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -bottom-8 h-32 bg-[radial-gradient(50%_50%_at_50%_50%,rgba(127,166,209,0.34),transparent)]"
        />
        <ul
          ref={trackRef}
          className="no-scrollbar relative isolate flex cursor-grab snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain py-9 [--card:min(62vw,19rem)] active:cursor-grabbing md:[--card:clamp(15rem,34svh,20rem)]"
          style={{ paddingInline: "calc(50% - var(--card) / 2)" }}
        >
          {products.map((p, i) => (
            <li key={p.id} className="relative w-[var(--card)] shrink-0 snap-center">
              <Link
                href={`/urunler/${p.slug}`}
                draggable={false}
                aria-label={`${p.name}, ${p.price}`}
                onClick={(e) => {
                  if (dragged.current) {
                    e.preventDefault();
                    return;
                  }
                  // Yeni sekmede açma kısayolları ürün sayfasına gider
                  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                  e.preventDefault();
                  // Yandaki slot önce ortaya gelir, ortadaki kart hızlı bakışı açar
                  if (i === active) openQuickView(p.slug);
                  else goTo(i);
                }}
                className="block select-none [-webkit-touch-callout:none]"
              >
                <span className="relative block aspect-[4/5] overflow-hidden rounded-2xl bg-secondary shadow-[0_34px_50px_-26px_rgba(0,0,0,0.95)]">
                  <Image
                    src={p.image}
                    alt=""
                    fill
                    draggable={false}
                    sizes="(max-width: 767px) 66vw, 384px"
                    className="object-cover"
                  />
                  {/* Stüdyo ışığı: beyaz fonlu fotoğrafları koyu temaya çarparak oturtur */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-[radial-gradient(72%_62%_at_50%_46%,#dbe5f4_18%,#7f90ab_62%,#1d2940)] mix-blend-multiply"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#070B14]/80 via-transparent via-40% to-[#070B14]/25"
                  />
                  {/* Yanlar gölgeye döner, ortadaki kart çelik çerçeveyle ışık alır */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-[#070B14]"
                    style={{ opacity: "calc(var(--off, 0) * 0.42)" }}
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 rounded-2xl border border-line"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 rounded-2xl shadow-[inset_0_0_0_1.5px_rgba(190,216,248,0.95),inset_0_0_26px_rgba(127,166,209,0.55)]"
                    style={{ opacity: "calc(1 - var(--off, 0))" }}
                  />
                  {p.discountBadge && (
                    <span className="absolute left-3 top-3 rounded-md bg-accent px-2.5 py-1 text-[11px] font-semibold tabular-nums text-accent-ink">
                      {p.discountBadge.replace("İndirim", "indirim")}
                    </span>
                  )}
                </span>
              </Link>
              <span className="sr-only">{i + 1}. ürün</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Ortadaki ürünün künyesi ve aksiyonları */}
      <div className="mx-auto flex max-w-3xl items-center justify-center gap-6 px-4">
        <button
          type="button"
          onClick={() => goTo(active - 1)}
          disabled={active === 0}
          aria-label="Önceki ürün"
          className={arrow}
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="flex w-full max-w-md flex-col items-center text-center">
          <p className="line-clamp-2 min-h-[3.1rem] text-lg font-medium leading-snug tracking-[-0.02em] md:min-h-0 md:text-xl">
            {current.name}
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {current.price}
            {current.oldPrice && (
              <span className="ml-2.5 text-[15px] font-normal text-foreground/60 line-through">
                {current.oldPrice}
              </span>
            )}
          </p>
          <div className="mt-4 grid w-full max-w-sm grid-cols-2 gap-2.5">
            <Link
              href={`/urunler/${current.slug}`}
              className="inline-flex min-h-[48px] items-center justify-center rounded-lg border border-line bg-background/50 px-3 text-[15px] font-medium transition-colors duration-150 hover:border-steel hover:text-steel"
            >
              İncele
            </Link>
            {current.personalization ? (
              // Baskıya yazılacak metin ürün sayfasında sorulur
              <Link href={`/urunler/${current.slug}`} className={buy}>
                Kişiselleştir
              </Link>
            ) : (
              <button
                type="button"
                onClick={() =>
                  current.priceOptions?.length
                    ? openQuickView(current.slug)
                    : addToCart(current.slug)
                }
                className={buy}
              >
                <Plus className="h-4 w-4" />
                Sepete Ekle
              </button>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => goTo(active + 1)}
          disabled={active >= last}
          aria-label="Sonraki ürün"
          className={arrow}
        >
          <ArrowRight className="h-5 w-5" />
        </button>
      </div>

      <div className="mt-5 flex flex-col items-center gap-2 px-4">
        <Link
          href="/urunler"
          className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-line px-7 text-[15px] font-medium transition-colors duration-150 hover:border-steel hover:text-steel md:hidden"
        >
          Tüm Mağazayı Gör
          <ArrowRight className="h-4 w-4" />
        </Link>
        <nav aria-label="Kategoriler" className="flex flex-wrap justify-center gap-x-5 text-sm">
          {categoriesOf(products).map((c) => (
            <Link
              key={c}
              href={`/urunler?kategori=${encodeURIComponent(c)}`}
              className="inline-flex min-h-[44px] items-center text-foreground/70 underline decoration-line underline-offset-4 transition-colors hover:text-foreground"
            >
              {c}
            </Link>
          ))}
        </nav>
      </div>
    </section>
  );
}
