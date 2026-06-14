"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, LayoutGrid, Cpu, MessageSquare } from "lucide-react";

const navLinks = [
  { label: "Ürünler", href: "/urunler", icon: LayoutGrid },
  { label: "Neden Biz?", href: "/#features", icon: Cpu },
  { label: "İletişim", href: "/iletisim", icon: MessageSquare },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleBtnMouseMove = useCallback((e: React.MouseEvent<HTMLAnchorElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 border-b transition-all duration-500 ${
        scrolled
          ? "border-white/10 bg-primary/80 shadow-[0_4px_30px_rgba(59,130,246,0.08)] backdrop-blur-xl"
          : "border-white/10 bg-primary/80 backdrop-blur-md"
      } px-4 py-3 md:px-8 md:py-4`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="font-heading text-xl uppercase tracking-widest text-foreground md:text-2xl">
            NEXA
          </span>
          <span className="font-heading text-xl uppercase tracking-widest text-accent md:text-2xl">
            3D
          </span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.label}
                href={link.href}
                className="relative flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-foreground after:absolute after:bottom-[-4px] after:left-0 after:h-[2px] after:w-0 after:bg-accent after:transition-all after:duration-300 hover:after:w-full"
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </Link>
            );
          })}
          <Link
            href="/iletisim"
            onMouseMove={handleBtnMouseMove}
            className="group relative overflow-hidden rounded-lg border border-accent/50 px-5 py-2.5 text-sm font-medium text-accent transition-all duration-300 hover:border-accent hover:bg-accent hover:text-white hover:shadow-[0_0_15px_rgba(59,130,246,0.5)]"
          >
            <span
              className="pointer-events-none absolute -inset-4 rounded-full bg-blue-400/20 opacity-0 blur-xl transition-opacity duration-300 group-hover:opacity-100"
              style={{
                left: mousePos.x - 16,
                top: mousePos.y - 16,
              }}
            />
            <span className="relative z-10">Teklif Al</span>
          </Link>
        </div>

        <button
          className="text-foreground md:hidden"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Menü"
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="mobile-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden md:hidden"
          >
            <div className="mt-4 flex flex-col gap-4 px-4 pb-4">
              {navLinks.map((link, i) => {
                const Icon = link.icon;
                return (
                  <motion.div
                    key={link.label}
                    initial={{ x: -40, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: i * 0.08, duration: 0.25 }}
                  >
                    <Link
                      href={link.href}
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-accent"
                    >
                      <Icon className="h-4 w-4" />
                      {link.label}
                    </Link>
                  </motion.div>
                );
              })}
              <Link
                href="/iletisim"
                onClick={() => setIsOpen(false)}
                className="inline-flex w-fit items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white transition-all hover:bg-accent-dim hover:shadow-[0_0_15px_rgba(59,130,246,0.5)]"
              >
                Teklif Al
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}