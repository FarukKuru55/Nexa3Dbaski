"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { MapPin, Mail, Send, CheckCircle } from "lucide-react";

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
  { label: "Ürünler", href: "/#products" },
  { label: "Neden Biz?", href: "/#features" },
  { label: "İletişim", href: "/iletisim" },
];

export default function Iletisim() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch("https://formspree.io/f/xvznkdjp", {
        method: "POST",
        body: new FormData(e.currentTarget),
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        setIsSuccess(true);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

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

      <section className="relative z-10 min-h-screen bg-background px-8 pt-32 pb-20">
        <div className="mx-auto grid max-w-6xl gap-16 md:grid-cols-2">
          <div className="flex flex-col justify-center">
            <h1 className="mb-6 font-heading text-5xl text-primary">
              BİZE ULAŞIN
            </h1>
            <p className="max-w-md text-lg text-slate-600">
              Özel tasarım talepleriniz, prototipleme ve seri üretim ihtiyaçlarınız için bizimle iletişime geçin.
            </p>
            <div className="mt-10 flex flex-col gap-5">
              <div className="flex items-center gap-3">
                <MapPin className="h-5 w-5 text-accent" />
                <span className="text-slate-600">Samsun, Türkiye</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-accent" />
                <Link
                  href="mailto:info@nexa3dbaski.com"
                  className="text-slate-600 transition-colors hover:text-accent"
                >
                  info@nexa3dbaski.com
                </Link>
              </div>
              <div className="flex items-center gap-3">
                <InstagramIcon className="h-5 w-5 text-accent" />
                <Link
                  href="https://www.instagram.com/nexa3dbaski/"
                  target="_blank"
                  className="text-slate-600 transition-colors hover:text-accent"
                >
                  @nexa3dbaski
                </Link>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-white p-8 shadow-lg">
            {isSuccess ? (
              <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
                <CheckCircle className="h-16 w-16 text-green-500" />
                <p className="text-lg font-semibold text-primary">
                  Mesajınız başarıyla iletildi.
                </p>
                <p className="text-sm text-slate-600">
                  En kısa sürede dönüş yapacağız.
                </p>
              </div>
            ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="name" className="text-sm font-medium text-primary">
                  Adınız Soyadınız
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  placeholder="Adınız Soyadınız"
                  className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-primary outline-none transition-colors focus:border-accent"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="email" className="text-sm font-medium text-primary">
                  E-posta Adresiniz
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  placeholder="E-posta Adresiniz"
                  className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-primary outline-none transition-colors focus:border-accent"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="message" className="text-sm font-medium text-primary">
                  Proje Detayları / Mesajınız
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  required
                  placeholder="Proje Detayları / Mesajınız"
                  className="resize-none rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-primary outline-none transition-colors focus:border-accent"
                />
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-accent py-3 text-sm font-semibold text-white transition-transform hover:scale-[1.02] disabled:opacity-50 disabled:hover:scale-100"
              >
                <Send className="h-4 w-4" />
                {isSubmitting ? "Gönderiliyor..." : "Mesaj Gönder"}
              </button>
            </form>
            )}
          </div>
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