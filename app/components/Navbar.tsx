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
        target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        openSearch();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const iconBtn =
    "relative flex h-10 w-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-foreground/[0.05]";

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 md:px-8">
        <Link href="/" aria-label="Nexa3D Baskı ana sayfa" className="shrink-0">
          <Logo />
        </Link>

        <nav className="ml-4 hidden items-center gap-5 md:flex lg:ml-6 lg:gap-7" aria-label="Ana menü">
          {navLinks.map((l) => {
            const active = l.href === pathname || (l.href !== "/" && !l.href.includes("#") && pathname.startsWith(l.href));
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`whitespace-nowrap text-[14px] transition-colors hover:text-foreground lg:text-[15px] ${
                  active ? "text-foreground" : "text-muted"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <button
            onClick={openSearch}
            className="hidden h-10 items-center gap-2 rounded-full border border-border px-4 text-sm text-muted transition-colors hover:border-accent/40 hover:text-foreground lg:flex"
            aria-label="Ürün ara"
          >
            <Search className="h-4 w-4" />
            Ürün ara
          </button>
          <button onClick={openSearch} className={`${iconBtn} lg:hidden`} aria-label="Ürün ara">
            <Search className="h-5 w-5" />
          </button>
          <Link href="/favoriler" className={iconBtn} aria-label={`Favoriler (${favs.length})`}>
            <Heart className="h-5 w-5" />
            {favs.length > 0 && <Badge n={favs.length} />}
          </Link>
          <button onClick={openCart} className={iconBtn} aria-label={`Sepet (${cartCount})`}>
            <ShoppingBag className="h-5 w-5" />
            {cartCount > 0 && <Badge n={cartCount} />}
          </button>
          <button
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
        <nav className="anim-fade border-t border-border bg-background md:hidden" aria-label="Mobil menü">
          <div className="mx-auto flex max-w-7xl flex-col px-4 py-2">
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setMenuOpen(false)}
                className="border-b border-border py-4 text-lg text-foreground last:border-0"
              >
                {l.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}

function Badge({ n }: { n: number }) {
  return (
    <span className="absolute right-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-accent px-1 text-[11px] font-semibold text-accent-ink">
      {n}
    </span>
  );
}
