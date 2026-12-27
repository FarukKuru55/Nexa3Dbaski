"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Menu, Search, ShoppingBag, X } from "lucide-react";
import BrandLogo from "@/app/components/BrandMark";
import { openCart, openSearch, useStore } from "@/lib/store";

const navLinks = [
  { label: "Mağaza", href: "/urunler" },
  { label: "Kişiye özel büst", href: "/ozel-bust" },
  { label: "3D Tablo", href: "/ozel-tablo" },
  { label: "Atölye", href: "/#atolye" },
  { label: "İletişim", href: "/iletisim" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const { cart, favs } = useStore();
  const cartCount = cart.reduce((n, l) => n + l.qty, 0);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        openSearch();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const iconBtn =
    "relative flex h-11 w-11 items-center justify-center rounded-lg border border-transparent text-foreground transition-colors hover:border-line hover:bg-card/70";

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-background shadow-[inset_0_1px_0_rgba(232,238,247,0.07)] md:bg-[linear-gradient(to_bottom,rgba(19,30,47,0.82),rgba(7,11,20,0.8))] md:backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 md:px-8">
        <Link href="/" aria-label="Nexa3D Baskı ana sayfa" className="flex shrink-0 items-center">
          <BrandLogo />
        </Link>

        <nav className="ml-1 hidden h-full items-center md:flex lg:ml-5 lg:gap-1" aria-label="Ana menü">
          {navLinks.map((l) => {
            const active =
              l.href === pathname ||
              (l.href !== "/" && !l.href.includes("#") && pathname.startsWith(l.href));
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={`relative flex h-full items-center whitespace-nowrap px-2 text-[14px] transition-colors lg:px-3.5 lg:text-[15px] ${
                  active
                    ? "bg-[linear-gradient(to_top,rgba(127,166,209,0.2),transparent_72%)] font-medium text-foreground"
                    : "text-foreground/70 hover:text-foreground"
                }`}
              >
                {l.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-px h-[2px] bg-[linear-gradient(to_right,transparent,#cfe3fb_22%,#cfe3fb_78%,transparent)] shadow-[0_0_12px_1px_rgba(127,166,209,0.7)]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-0.5 max-md:-mr-2">
          <button
            type="button"
            onClick={openSearch}
            className="mr-1 hidden h-10 items-center gap-2 rounded-lg border border-line bg-background/45 px-3.5 text-sm text-foreground/70 transition-colors hover:border-steel hover:text-foreground lg:flex"
            aria-label="Ürün ara"
          >
            <Search className="h-3.5 w-3.5" />
            <span>Ürün ara</span>
            <kbd className="ml-1 rounded border border-border px-1.5 py-0.5 text-[10px] tabular-nums text-muted">
              /
            </kbd>
          </button>
          <button
            type="button"
            onClick={openSearch}
            className={`${iconBtn} lg:hidden`}
            aria-label="Ürün ara"
          >
            <Search className="h-5 w-5" />
          </button>
          <Link href="/favoriler" className={iconBtn} aria-label={`Favoriler (${favs.length})`}>
            <Heart className="h-5 w-5" />
            {favs.length > 0 && <Badge n={favs.length} />}
          </Link>
          <button
            type="button"
            onClick={openCart}
            className={iconBtn}
            aria-label={`Sepet (${cartCount})`}
          >
            <ShoppingBag className="h-5 w-5" />
            {cartCount > 0 && <Badge n={cartCount} />}
          </button>
          <button
            type="button"
            className={`${iconBtn} md:hidden`}
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Menü"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          className="anim-fade absolute inset-x-0 top-full border-b border-line bg-[linear-gradient(170deg,#16233a,#0d1423_55%,#0a101d)] shadow-[0_30px_50px_-20px_rgba(0,0,0,0.9)] md:hidden"
          aria-label="Mobil menü"
        >
          <div className="flex flex-col gap-1 p-3">
            {navLinks.map((l) => {
              const active =
                l.href === pathname ||
                (l.href !== "/" && !l.href.includes("#") && pathname.startsWith(l.href));
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-[52px] items-center justify-between rounded-lg border px-4 text-base ${
                    active
                      ? "border-steel/70 bg-card font-medium text-foreground"
                      : "border-transparent text-foreground/85"
                  }`}
                >
                  <span>{l.label}</span>
                  {active && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-steel" />}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}

function Badge({ n }: { n: number }) {
  return (
    <span className="absolute right-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-steel px-1 text-[11px] font-semibold tabular-nums text-accent-ink">
      {n}
    </span>
  );
}
