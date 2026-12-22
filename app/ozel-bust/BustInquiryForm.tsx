"use client";

import { useState } from "react";
import { MessageCircle, Camera } from "lucide-react";
import { InstagramIcon } from "@/app/components/SocialIcons";
import {
  bustSizes,
  buildWhatsAppLink,
  formatPrice,
  INSTAGRAM_URL,
} from "@/data/bust";

export default function BustInquiryForm() {
  const [sizeId, setSizeId] = useState("20");
  const [name, setName] = useState("");
  const [baseText, setBaseText] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  const selected = bustSizes.find((s) => s.id === sizeId)!;

  function buildMessage() {
    const lines = [
      "Merhaba, kişiye özel 3D büst hakkında bilgi almak istiyorum.",
      "",
      name.trim() ? `Ad Soyad: ${name.trim()}` : null,
      `Tercih ettiğim boyut: ${selected.height} (${selected.name}) - ${formatPrice(selected.price)}`,
      baseText.trim() ? `Kaide yazısı: ${baseText.trim()}` : null,
      note.trim() ? `Notum: ${note.trim()}` : null,
      "",
      "Tam önden ve yandan (profil) fotoğraflarımı bu mesajın devamında gönderiyorum.",
    ];
    return lines.filter((l) => l !== null).join("\n");
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError("Lütfen adınızı yazın.");
      return;
    }
    setError("");
    window.open(buildWhatsAppLink(buildMessage()), "_blank", "noopener,noreferrer");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-6 rounded-2xl border border-border bg-card p-5 shadow-xl shadow-black/20 md:p-8"
    >
      <div>
        <h2 className="font-heading text-2xl text-foreground">Bilgi ve Ön Değerlendirme Alın</h2>
        <p className="mt-2 text-sm text-muted">
          Tercihlerinizi seçin, WhatsApp&apos;ta hazır mesajla bize ulaşın ve
          fotoğraflarınızı aynı sohbette iletin.
        </p>
      </div>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 text-sm font-medium text-foreground">Boyut</legend>
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {bustSizes.map((size) => {
            const active = size.id === sizeId;
            return (
              <label
                key={size.id}
                className={`relative cursor-pointer rounded-xl border p-3 text-center transition-all sm:p-4 ${
                  active
                    ? "border-accent bg-accent/10 shadow-[0_0_20px_-8px_rgba(59,130,246,0.6)]"
                    : "border-border bg-secondary hover:border-accent/40"
                }`}
              >
                <input
                  type="radio"
                  name="size"
                  value={size.id}
                  checked={active}
                  onChange={() => setSizeId(size.id)}
                  className="sr-only"
                />
                {size.popular && (
                  <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-white">
                    Önerilen
                  </span>
                )}
                <span className="block font-heading text-xl text-foreground sm:text-2xl">{size.height}</span>
                <span className="mt-1 block text-xs text-muted">{size.name}</span>
                <span className="mt-1 block text-sm font-bold text-accent">{formatPrice(size.price)}</span>
              </label>
            );
          })}
        </div>
        <p className="text-xs text-muted">{selected.note}</p>
      </fieldset>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="bust-name" className="text-sm font-medium text-foreground">
          Adınız Soyadınız
        </label>
        <input
          id="bust-name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError("");
          }}
          placeholder="Adınız Soyadınız"
          className="rounded-lg border border-border bg-secondary px-4 py-3 text-sm text-foreground outline-none transition-all placeholder:text-muted focus:border-accent focus:ring-1 focus:ring-accent"
        />
        {error && <p className="text-xs text-red-400">{error}</p>}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="bust-base" className="text-sm font-medium text-foreground">
          Kaide yazısı <span className="font-normal text-muted">(isteğe bağlı)</span>
        </label>
        <input
          id="bust-base"
          value={baseText}
          onChange={(e) => setBaseText(e.target.value)}
          maxLength={40}
          placeholder="Örn: Ayşe - 2026"
          className="rounded-lg border border-border bg-secondary px-4 py-3 text-sm text-foreground outline-none transition-all placeholder:text-muted focus:border-accent focus:ring-1 focus:ring-accent"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="bust-note" className="text-sm font-medium text-foreground">
          Eklemek istedikleriniz <span className="font-normal text-muted">(isteğe bağlı)</span>
        </label>
        <textarea
          id="bust-note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={3}
          placeholder="Hediye mi? Ne zamana lazım? Çiftli veya evcil hayvan figürü mü istiyorsunuz?"
          className="resize-none rounded-lg border border-border bg-secondary px-4 py-3 text-sm text-foreground outline-none transition-all placeholder:text-muted focus:border-accent focus:ring-1 focus:ring-accent"
        />
      </div>

      <div className="flex items-start gap-3 rounded-lg border border-accent/20 bg-accent/5 p-4 text-sm text-muted">
        <Camera className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
        <p>
          Fotoğrafları bu sayfaya yüklemiyoruz; WhatsApp sohbetinde göndermeniz yeterli.
          İyi ışık alan <span className="text-foreground">1 adet tam önden</span> ve{" "}
          <span className="text-foreground">1 adet yandan (profil)</span> fotoğraf işimizi görür.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-500 py-3.5 text-sm font-semibold text-white transition-all hover:bg-green-600 hover:shadow-[0_0_20px_-5px_rgba(34,197,94,0.5)]"
        >
          <MessageCircle className="h-4 w-4" />
          WhatsApp ile Fotoğraf Gönder
        </button>
        <a
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-secondary py-3.5 text-sm font-semibold text-foreground transition-all hover:border-accent/50"
        >
          <InstagramIcon className="h-4 w-4 text-accent" />
          Instagram&apos;dan DM Gönder
        </a>
      </div>
    </form>
  );
}
