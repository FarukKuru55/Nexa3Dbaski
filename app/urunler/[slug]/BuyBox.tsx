"use client";

import { useEffect, useRef, useState } from "react";
import { CreditCard, Heart, Landmark, MessageCircle, Minus, Plus, ShoppingBag } from "lucide-react";
import { addToCart, toggleFav, useStore } from "@/lib/store";
import { shopierChoice, shopierFor, parsePrice, formatTL, type Product } from "@/lib/products";
import { buildWhatsAppLink } from "@/data/bust";

export default function BuyBox({ product }: { product: Product }) {
  const options = product.priceOptions ?? [];
  const [optIdx, setOptIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [custom, setCustom] = useState("");
  const [customError, setCustomError] = useState(false);
  const customRef = useRef<HTMLInputElement>(null);
  const payRef = useRef<HTMLDivElement>(null);
  const [payInView, setPayInView] = useState(false);
  const { favs } = useStore();
  const fav = favs.includes(product.slug);

  // Ödeme kutusu ekrandayken mobil sabit çubuğu gizle
  useEffect(() => {
    const el = payRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setPayInView(e.isIntersecting), {
      threshold: 0.4,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const personalization = product.personalization;
  const note = custom.trim() || undefined;
  const option = options[optIdx];
  const price = option ? option.price : product.price;
  const shopier = shopierFor(product, option?.label);
  const choice = shopierChoice(product, option?.label);
  const ask = buildWhatsAppLink(`Merhaba, "${product.name}" hakkında bilgi almak istiyorum.`);
  const total = formatTL(parsePrice(price) * qty);
  const havale = buildWhatsAppLink(
    [
      "Merhaba, Havale / EFT ile sipariş vermek istiyorum:",
      "",
      `• ${qty} x ${product.name}${option ? ` (${option.label})` : ""} - ${total}`,
      personalization ? `Yazılacak metin: ${note ?? ""}` : null,
      "",
      `Toplam: ${total}`,
      "IBAN bilgisini paylaşabilir misiniz?",
    ]
      .filter((line): line is string => line !== null)
      .join("\n"),
  );

  /** Yazı isteyen üründe metin girilmeden sepete ekleme ve ödeme ilerlemez. */
  function textReady() {
    if (!personalization || note) return true;
    setCustomError(true);
    customRef.current?.focus({ preventScroll: true });
    customRef.current?.scrollIntoView({ block: "center" });
    return false;
  }
  const guard = (e: React.MouseEvent) => {
    if (!textReady()) e.preventDefault();
  };
  const add = () => {
    if (textReady()) addToCart(product.slug, option?.label, qty, note);
  };

  return (
    <div className="glass mt-4 p-4 sm:p-5 lg:mt-5 lg:p-6">
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <span className="text-[2.35rem] font-semibold leading-none tracking-[-0.045em] tabular-nums text-foreground">
          {price}
        </span>
        {product.oldPrice && !option && (
          <span className="text-lg tabular-nums text-foreground/55 line-through">
            {product.oldPrice}
          </span>
        )}
        {product.discountBadge && !option && (
          <span className="rounded-md bg-accent px-2.5 py-1 text-xs font-semibold tabular-nums text-accent-ink">
            {product.discountBadge.replace("İndirim", "indirim")}
          </span>
        )}
      </p>

      {options.length > 0 && (
        <fieldset className="mt-5">
          <legend className="mb-2 text-sm font-medium text-foreground/80">Paket seçeneği</legend>
          <div className="flex gap-2.5" role="radiogroup">
            {options.map((o, i) => (
              <button
                key={o.label}
                type="button"
                role="radio"
                aria-checked={i === optIdx}
                onClick={() => setOptIdx(i)}
                className="choice flex-1 px-4 py-2.5"
              >
                <span className="block text-sm text-foreground/70">{o.label}</span>
                <span className="block text-lg font-semibold tabular-nums text-foreground">
                  {o.price}
                </span>
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {personalization && (
        <div className="mt-5">
          <label
            htmlFor="custom-text"
            className="mb-2 block text-sm font-medium text-foreground/85"
          >
            {personalization.label}
          </label>
          <input
            id="custom-text"
            ref={customRef}
            value={custom}
            onChange={(e) => {
              setCustom(e.target.value);
              if (e.target.value.trim()) setCustomError(false);
            }}
            required
            aria-invalid={customError}
            aria-describedby={customError ? "custom-text-error" : undefined}
            maxLength={40}
            placeholder={personalization.placeholder}
            className="field"
          />
          {customError && (
            <p id="custom-text-error" role="alert" className="mt-2 text-sm font-medium text-danger">
              Devam etmek için ürüne yazılacak metni girin.
            </p>
          )}
        </div>
      )}

      <div className="mt-5 flex gap-2">
        <div className="well flex h-12 items-center rounded-lg">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            aria-label="Adedi azalt"
            className="flex h-11 w-9 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-card min-[390px]:w-11"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-8 text-center text-sm font-medium tabular-nums" aria-live="polite">
            {qty}
          </span>
          <button
            type="button"
            onClick={() => setQty((q) => Math.min(20, q + 1))}
            aria-label="Adedi artır"
            className="flex h-11 w-9 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-card min-[390px]:w-11"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
        <button
          type="button"
          onClick={add}
          className={`btn flex-1 whitespace-nowrap px-2 ${shopier ? "btn-secondary" : "btn-primary"}`}
        >
          <ShoppingBag className="h-4 w-4 max-[359px]:hidden" />
          Sepete ekle
        </button>
        <button
          type="button"
          onClick={() => toggleFav(product.slug)}
          aria-pressed={fav}
          aria-label={fav ? "Favorilerden çıkar" : "Favorilere ekle"}
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border transition-colors ${
            fav ? "border-accent bg-card" : "border-line bg-background/45 hover:border-sand"
          }`}
        >
          <Heart className={`h-5 w-5 ${fav ? "fill-sand text-sand" : "text-foreground"}`} />
        </button>
      </div>

      {/* Hibrit Ödeme Kutusu: Kart (Shopier) + Havale/EFT */}
      <div ref={payRef} className="mt-2.5 flex flex-col gap-2.5">
        {shopier && (
          <a
            href={shopier}
            onClick={guard}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary min-h-[54px] px-3 text-base"
          >
            <CreditCard className="h-5 w-5" />
            Kart ile Güvenli Öde
            <span className="text-sm font-normal text-accent-ink/70">· Shopier</span>
          </a>
        )}
        {shopier && choice && (
          <p className="rounded-lg border border-sand/60 bg-sand/10 px-3 py-2.5 text-sm font-medium leading-snug text-foreground">
            Shopier ekranında “{choice}” seçeneğini seçin. Sayfa Tekli paketle açılır.
          </p>
        )}
        {shopier && (qty > 1 || personalization) && (
          <p className="text-[13px] leading-relaxed text-foreground/70">
            {qty > 1 &&
              "Shopier bağlantısı seçtiğiniz adedi taşımaz; ödeme sayfasında kontrol edin. "}
            {personalization && "Kartla ödediğinizde yazılacak metni bize WhatsApp’tan da iletin."}
          </p>
        )}
        <a
          href={havale}
          onClick={guard}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-secondary px-3"
        >
          <Landmark className="h-4 w-4 text-sand" />
          Havale / EFT ile sipariş verin
        </a>
        <p className="text-[13px] leading-relaxed text-foreground/70">
          Havale / EFT seçeneğinde sipariş özetiniz WhatsApp’tan iletilir, IBAN bilgisi yanıt olarak
          gönderilir.
        </p>
        <a
          href={ask}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[44px] items-center justify-center gap-2 border-t border-border pt-2 text-sm font-medium text-foreground/85 transition-colors hover:text-sand"
        >
          <MessageCircle className="h-4 w-4 text-[#25d366]" />
          WhatsApp’tan ürün hakkında soru sorun
        </a>
      </div>

      {/* Mobil sabit satın alma çubuğu */}
      <div
        data-mobile-bar="md"
        className={`fixed inset-x-0 bottom-0 z-50 border-t border-line bg-[image:var(--bar-bg)] px-4 pt-3 shadow-[inset_0_1px_0_rgb(var(--edge)/0.1),0_-18px_34px_-18px_rgb(var(--shade)/0.6)] pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-[transform,visibility] duration-200 md:hidden ${
          payInView ? "invisible translate-y-full" : ""
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className={choice ? "text-xs leading-tight text-sand" : "truncate text-xs text-foreground/65"}>
              {choice ? `Shopier’de “${choice}” seçin` : (option?.label ?? "Birim fiyat")}
            </p>
            <p className="whitespace-nowrap text-lg font-semibold tabular-nums text-foreground">
              {price}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={add}
              aria-label="Sepete ekle"
              className={`btn ${shopier ? "btn-secondary w-12 px-0" : "btn-primary px-5"}`}
            >
              {shopier ? <ShoppingBag className="h-5 w-5" /> : "Sepete ekle"}
            </button>
            {shopier && (
              <a
                href={shopier}
                onClick={guard}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary px-5"
              >
                Kart ile Öde
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
