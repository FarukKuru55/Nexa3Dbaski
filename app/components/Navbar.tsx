"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Menu, Search, ShoppingBag, X } from "lucide-react";
import Logo from "@/app/components/Logo";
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
    "relative flex h-10 w-10 items-center justify-center rounded-lg border border-transparent text-foreground transition-colors hover:border-border hover:bg-secondary";

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background md:bg-background/95 md:backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 md:px-8">
        <Link href="/" aria-label="Nexa3D Baskı ana sayfa" className="shrink-0">
          <Logo />
        </Link>

        <nav className="ml-4 hidden items-center gap-5 md:flex lg:ml-8 lg:gap-7" aria-label="Ana menü">
          {navLinks.map((l) => {
            const active =
              l.href === pathname ||
              (l.href !== "/" && !l.href.includes("#") && pathname.startsWith(l.href));
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`relative py-1 whitespace-nowrap text-[14px] transition-colors lg:text-[15px] ${
                  active ? "font-medium text-foreground" : "text-muted hover:text-foreground"
                }`}
              >
                {l.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-steel"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={openSearch}
            className="hidden h-9 items-center gap-2 rounded-lg border border-border bg-secondary/70 px-3.5 text-sm text-muted transition-colors hover:border-line hover:text-foreground lg:flex"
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
          className="anim-fade border-t border-border bg-secondary md:hidden"
          aria-label="Mobil menü"
        >
          <div className="mx-auto flex max-w-7xl flex-col px-4 py-2">
            {navLinks.map((l) => {
              const active =
                l.href === pathname ||
                (l.href !== "/" && !l.href.includes("#") && pathname.startsWith(l.href));
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center justify-between border-b border-border py-4 text-base last:border-0 ${
                    active ? "font-medium text-foreground" : "text-foreground/85"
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
