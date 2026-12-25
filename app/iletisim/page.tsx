"use client";

import { useState } from "react";
import { MapPin, Send, CheckCircle, AlertCircle, ArrowRight } from "lucide-react";
import { InstagramIcon, MailIcon } from "@/app/components/SocialIcons";
import { buildWhatsAppLink } from "@/data/bust";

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

  const fieldClass =
    "w-full rounded-lg border border-border bg-card px-4 py-3 text-base text-foreground outline-none transition-colors placeholder:text-muted focus:border-steel sm:text-sm";

  return (
    <section className="mx-auto max-w-7xl px-4 pb-16 pt-10 md:px-8 md:pb-24 md:pt-16">
      <div className="grid gap-10 md:grid-cols-12 md:gap-14">
        <div className="flex flex-col justify-center md:col-span-5">
          <p className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-steel">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-steel" />
            İletişim · STL / STEP Özel Baskı
          </p>
          <h1 className="mt-3 text-4xl tracking-[-0.04em] text-foreground md:text-5xl">
            Bize ulaşın
          </h1>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-muted md:text-base">
            Özel baskı talepleriniz, STL/STEP dosyalarınız, prototipleme ve kişiye özel hediye
            fikirleriniz için bize yazın.
          </p>

          <div className="mt-8 flex flex-col gap-3.5">
            <div className="steel-panel flex items-center gap-3.5 rounded-xl bg-secondary p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-card">
                <MapPin className="h-4 w-4 text-steel" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">Konum</p>
                <p className="text-sm text-muted">Samsun, Türkiye</p>
              </div>
            </div>

            <div className="steel-panel flex items-center gap-3.5 rounded-xl bg-secondary p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-card">
                <MailIcon className="h-4 w-4 text-steel" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">E-posta</p>
                <a
                  href="mailto:info@nexa3dbaski.com"
                  className="block truncate text-sm text-muted transition-colors hover:text-steel"
                >
                  info@nexa3dbaski.com
                </a>
              </div>
            </div>

            <div className="steel-panel flex items-center gap-3.5 rounded-xl bg-secondary p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-card">
                <InstagramIcon className="h-4 w-4 text-steel" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">Instagram</p>
                <a
                  href="https://www.instagram.com/nexa3dbaski/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block truncate text-sm text-muted transition-colors hover:text-steel"
                >
                  @nexa3dbaski
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="steel-panel rounded-xl bg-secondary p-5 sm:p-8 md:col-span-7">
          {status === "success" ? (
            <div className="flex flex-col items-center justify-center gap-4 py-14 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-400/10">
                <CheckCircle className="h-8 w-8 text-emerald-400" />
              </div>
              <p className="text-lg font-semibold text-foreground">
                Mesajınız başarıyla iletildi.
              </p>
              <p className="text-sm text-muted">En kısa sürede dönüş yapacağız.</p>
              <button
                type="button"
                onClick={() => setStatus("idle")}
                className="mt-3 rounded-lg border border-line bg-card px-5 py-2.5 text-sm text-foreground transition-colors hover:border-steel hover:text-steel"
              >
                Yeni Mesaj Gönder
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <h2 className="text-xl font-medium tracking-[-0.02em] text-foreground">
                Mesaj gönderin
              </h2>

              {status === "error" && (
                <div className="flex items-center gap-3 rounded-lg border border-red-400/30 bg-red-400/10 px-4 py-3">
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
                  className={fieldClass}
                />
                {errors.name && <p className="text-xs text-red-400">{errors.name}</p>}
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
                  className={fieldClass}
                />
                {errors.email && <p className="text-xs text-red-400">{errors.email}</p>}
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
                  placeholder="Proje Detayları / Mesajınız (STL/STEP varsa belirtebilirsiniz)"
                  onChange={() => handleInputChange("message")}
                  className={`${fieldClass} resize-none`}
                />
                {errors.message && <p className="text-xs text-red-400">{errors.message}</p>}
              </div>

              <button
                type="submit"
                disabled={status === "loading"}
                className="mt-1 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-accent py-3 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-dim disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                {status === "loading" ? "Gönderiliyor..." : "Mesaj Gönder"}
                {status !== "loading" && <ArrowRight className="h-4 w-4" />}
              </button>

              <div className="relative mt-2 flex items-center gap-3 before:absolute before:left-0 before:top-1/2 before:h-px before:w-full before:bg-border">
                <span className="relative z-10 mx-auto bg-secondary px-3 text-xs text-muted">
                  veya
                </span>
              </div>

              <a
                href={buildWhatsAppLink("Merhaba, özel bir 3D tasarım hakkında bilgi almak istiyorum.")}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg border border-line bg-card/60 py-3 text-sm font-medium text-foreground transition-colors hover:border-steel hover:text-steel"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 text-[#25d366]">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413" />
                </svg>
                WhatsApp ile Hızlı Yaz
              </a>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
