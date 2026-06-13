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
    <section className="relative min-h-screen px-8 pt-32 pb-20">
      <div className="pointer-events-none absolute -top-20 left-0 h-[400px] w-[400px] rounded-full bg-accent/5 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-[300px] w-[300px] rounded-full bg-blue-500/5 blur-[100px]" />

      <div className="relative z-10 mx-auto grid max-w-6xl gap-16 md:grid-cols-2">
        <div className="flex flex-col justify-center">
          <span className="mb-3 inline-flex w-fit items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-4 py-1.5 text-xs font-medium text-accent">
            İletişim
          </span>
          <h1 className="mb-4 font-heading text-5xl text-foreground md:text-6xl">
            BİZE ULAŞIN
          </h1>
          <p className="max-w-md text-lg text-muted">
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

        <div className="rounded-2xl border border-border bg-card p-8 shadow-xl shadow-black/20">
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
            </form>
          )}
        </div>
      </div>
    </section>
  );
}