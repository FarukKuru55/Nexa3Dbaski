import Image from "next/image";
import Link from "next/link";
import { Mail } from "lucide-react";
import products from "@/data/products.json";

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

const navLinks = [
  { label: "Ürünler", href: "/urunler" },
  { label: "Neden Biz?", href: "/#features" },
  { label: "İletişim", href: "/iletisim" },
];

export default function Urunler() {
  return (
    <div className="min-h-screen bg-background font-sans relative">
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(15,23,42,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(15,23,42,0.03) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      <nav className="relative z-10 bg-primary px-8 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/images/logo-koyu.png"
              alt="Nexa3D Logo"
              width={40}
              height={40}
              className="rounded"
            />
            <span className="font-heading text-2xl uppercase tracking-wider text-white">
              NEXA3D
            </span>
          </Link>
          <div className="hidden items-center gap-8 md:flex">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-sm font-medium text-white/80 transition-colors hover:text-accent"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </nav>

      <section className="relative z-10 bg-background px-8 pt-32 pb-20">
        <h1 className="mb-4 text-center font-heading text-5xl text-primary">
          TÜM ÜRÜNLERİMİZ
        </h1>
        <p className="text-center text-lg text-slate-600">
          Otonom üretim hattımızdan çıkan yüksek hassasiyetli tasarımlar.
        </p>
        <div className="mx-auto mt-12 grid max-w-7xl grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <div
              key={product.id}
              className="flex flex-col overflow-hidden rounded-lg bg-white shadow-md"
            >
              <div className="relative aspect-square w-full">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-base font-bold text-primary">
                  {product.name}
                </h3>
                <p className="mt-1 text-sm text-slate-600">{product.price}</p>
                <Link
                  href={product.shopierLink}
                  className="mt-4 block w-full bg-accent py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-blue-700"
                >
                  Satın Al
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <footer className="relative z-10 bg-primary px-8 py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 md:flex-row md:justify-between">
          <p className="text-sm text-white/80">
            &copy; 2026 Nexa3D Baski. Tüm hakları saklıdır.
          </p>
          <div className="flex items-center gap-5">
            <Link
              href="https://www.instagram.com/nexa3dbaski/"
              target="_blank"
              className="text-white/70 transition-colors hover:text-accent"
            >
              <InstagramIcon className="h-7 w-7" />
            </Link>
            <Link
              href="mailto:info@nexa3dbaski.com"
              className="text-white/70 transition-colors hover:text-accent"
            >
              <Mail className="h-7 w-7" />
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}