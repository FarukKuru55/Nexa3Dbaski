"use client";

import { useState } from "react";
import Link from "next/link";
import { MapPin, Send, CheckCircle, AlertCircle, ArrowRight } from "lucide-react";
import { InstagramIcon, MailIcon } from "@/app/components/SocialIcons";

type FormStatus = "idle" | "loading" | "success" | "error";
type FormErrors = { name?: string; email?: string; message?: string };

export default function Iletisim() {
  const [status, setStatus] = useState<FormStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});

  function validate(form: HTMLFormElement): FormErrors {
    const formData = new FormData(form);
    const errs: FormErrors = {};
    const name = (formData.get("name") as string) ?? "";
    const email = (formData.get("email") as string) ?? "";
    const message = (formData.get("message") as string) ?? "";

    if (name.trim().length < 3) {
      errs.name = "Ad Soyad en az 3 karakter olmalıdır.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = "Geçerli bir e-posta adresi giriniz.";
    }
    if (message.trim().length < 20) {
      errs.message = "Mesaj en az 20 karakter olmalıdır.";
    }
    return errs;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const validationErrors = validate(form);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) return;

    setStatus("loading");
    setErrorMessage("");

    try {
      const res = await fetch("https://formspree.io/f/xvznkdjp", {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        setStatus("success");
      } else {
        setStatus("error");
        setErrorMessage("Sunucu hatası oluştu. Lütfen daha sonra tekrar deneyin.");
      }
    } catch {
      setStatus("error");
      setErrorMessage("Bağlantı hatası. Lütfen internet bağlantınızı kontrol edin ve tekrar deneyin.");
    }
  }

  function handleInputChange(field: keyof FormErrors) {
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
    if (status === "error") {
      setStatus("idle");
      setErrorMessage("");
    }
  }

  return (
    <section className="relative min-h-screen px-4 pt-24 pb-12 md:px-8 md:pt-32 md:pb-20">
      <div className="pointer-events-none absolute -top-20 left-0 h-[400px] w-[400px] rounded-full bg-accent/5 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-[300px] w-[300px] rounded-full bg-blue-500/5 blur-[100px]" />

      <div className="relative z-10 mx-auto grid max-w-6xl gap-10 md:gap-16 md:grid-cols-2">
        <div className="flex flex-col justify-center">
          <span className="mb-3 inline-flex w-fit items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-4 py-1.5 text-xs font-medium text-accent">
            İletişim
          </span>
          <h1 className="mb-4 font-heading text-3xl text-foreground md:text-5xl">
            BİZE ULAŞIN
          </h1>
          <p className="max-w-md text-base text-muted md:text-lg">
            Özel tasarım talepleriniz, prototipleme ve seri üretim ihtiyaçlarınız için bizimle iletişime geçin.
          </p>
          <div className="mt-10 flex flex-col gap-5">
            <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-4 transition-all hover:border-accent/30 hover:shadow-[0_0_20px_-5px_rgba(59,130,246,0.15)]">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/10">
                <MapPin className="h-5 w-5 text-accent" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Konum</p>
                <p className="text-sm text-muted">Samsun, Türkiye</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-4 transition-all hover:border-accent/30 hover:shadow-[0_0_20px_-5px_rgba(59,130,246,0.15)]">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/10">
                <MailIcon className="h-5 w-5 text-accent" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">E-posta</p>
                <Link
                  href="mailto:info@nexa3dbaski.com"
                  className="text-sm text-muted transition-colors hover:text-accent"
                >
                  info@nexa3dbaski.com
                </Link>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-4 transition-all hover:border-accent/30 hover:shadow-[0_0_20px_-5px_rgba(59,130,246,0.15)]">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/10">
                <InstagramIcon className="h-5 w-5 text-accent" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Instagram</p>
                <Link
                  href="https://www.instagram.com/nexa3dbaski/"
                  target="_blank"
                  className="text-sm text-muted transition-colors hover:text-accent"
                >
                  @nexa3dbaski
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-xl shadow-black/20 md:p-8">
          {status === "success" ? (
            <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full border border-green-500/30 bg-green-500/10">
                <CheckCircle className="h-10 w-10 text-green-500" />
              </div>
              <p className="text-lg font-semibold text-foreground">
                Mesajınız başarıyla iletildi.
              </p>
              <p className="text-sm text-muted">
                En kısa sürede dönüş yapacağız.
              </p>
              <button
                onClick={() => setStatus("idle")}
                className="mt-4 rounded-lg border border-border bg-secondary px-6 py-2 text-sm text-foreground transition-colors hover:border-accent/50"
              >
                Yeni Mesaj Gönder
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <h2 className="mb-2 font-heading text-xl text-foreground">
                Mesaj Gönderin
              </h2>

              {status === "error" && (
                <div className="flex items-center gap-3 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3">
                  <AlertCircle className="h-5 w-5 shrink-0 text-red-400" />
                  <p className="text-sm text-red-400">{errorMessage}</p>
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <label htmlFor="name" className="text-sm font-medium text-foreground">
                  Adınız Soyadınız
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  placeholder="Adınız Soyadınız"
                  onChange={() => handleInputChange("name")}
                  className="rounded-lg border border-border bg-secondary px-4 py-3 text-sm text-foreground outline-none transition-all placeholder:text-muted focus:border-accent focus:ring-1 focus:ring-accent"
                />
                {errors.name && (
                  <p className="text-xs text-red-400">{errors.name}</p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="email" className="text-sm font-medium text-foreground">
                  E-posta Adresiniz
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  placeholder="E-posta Adresiniz"
                  onChange={() => handleInputChange("email")}
                  className="rounded-lg border border-border bg-secondary px-4 py-3 text-sm text-foreground outline-none transition-all placeholder:text-muted focus:border-accent focus:ring-1 focus:ring-accent"
                />
                {errors.email && (
                  <p className="text-xs text-red-400">{errors.email}</p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="message" className="text-sm font-medium text-foreground">
                  Proje Detayları / Mesajınız
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  required
                  placeholder="Proje Detayları / Mesajınız"
                  onChange={() => handleInputChange("message")}
                  className="resize-none rounded-lg border border-border bg-secondary px-4 py-3 text-sm text-foreground outline-none transition-all placeholder:text-muted focus:border-accent focus:ring-1 focus:ring-accent"
                />
                {errors.message && (
                  <p className="text-xs text-red-400">{errors.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={status === "loading"}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-accent py-3.5 text-sm font-semibold text-white transition-all hover:bg-accent-dim hover:shadow-[0_0_20px_-5px_rgba(59,130,246,0.4)] disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                {status === "loading" ? "Gönderiliyor..." : "Mesaj Gönder"}
                {status !== "loading" && <ArrowRight className="h-4 w-4" />}
              </button>

              <div className="relative mt-4 flex items-center gap-3 before:absolute before:left-0 before:top-1/2 before:h-px before:w-full before:bg-border">
                <span className="relative z-10 mx-auto bg-card px-3 text-xs text-muted">veya</span>
              </div>

              <a
                href="https://wa.me/905466698179?text=Merhaba,%20%C3%B6zel%20bir%203D%20tasar%C4%B1m%20hakk%C4%B1nda%20bilgi%20almak%20istiyorum."
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg border border-green-500/30 bg-green-500/10 py-3.5 text-sm font-semibold text-green-400 transition-all hover:border-green-500/50 hover:bg-green-500/20"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413" />
                </svg>
                WhatsApp Destek
              </a>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}