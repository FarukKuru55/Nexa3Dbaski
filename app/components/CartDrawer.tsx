"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, X } from "lucide-react";
import { clearCart, closeCart, setQty, useStore } from "@/lib/store";
import { useDialog } from "@/lib/hooks";
import { findProduct, formatTL, shopierFor, unitPrice, type Product } from "@/lib/products";
import { buildWhatsAppLink } from "@/data/bust";

type Line = { key: string; product: Product; option?: string; note?: string; qty: number; unit: number };

export default function CartDrawer() {
  const { cart, cartOpen } = useStore();
  useDialog(cartOpen, closeCart);

  if (!cartOpen) return null;

  const lines: Line[] = cart.flatMap((l) => {
    const product = findProduct(l.slug);
    return product
      ? [{ key: l.key, product, option: l.option, note: l.note, qty: l.qty, unit: unitPrice(product, l.option) }]
      : [];
  });
  const total = lines.reduce((n, l) => n + l.unit * l.qty, 0);

  function orderMessage() {
    const rows = lines.map((l) => {
      const row = `• ${l.qty} x ${l.product.name}${l.option ? ` (${l.option})` : ""} - ${formatTL(l.unit * l.qty)}`;
      return l.product.personalization
        ? `${row}\n  Yazılacak metin: ${l.note ?? "Bu sohbetten ileteceğim"}`
        : row;
    });
    return [
      "Merhaba, Havale / EFT ile sipariş vermek istiyorum:",
      "",
      ...rows,
      "",
      `Toplam: ${formatTL(total)}`,
      "IBAN bilgisini paylaşabilir misiniz?",
    ].join("\n");
  }

  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Sepet">
      <div className="anim-fade absolute inset-0 bg-black/60" onClick={closeCart} />
      <aside className="anim-drawer steel-panel absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-y-0 border-r-0 bg-background">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="text-xl">Sepetiniz</h2>
          <button
            onClick={closeCart}
            aria-label="Sepeti kapat"
            className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-foreground/[0.05]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <ShoppingBag className="h-10 w-10 text-muted" strokeWidth={1.2} />
            <p className="text-lg">Sepetiniz boş</p>
            <p className="max-w-xs text-sm text-muted">
              Beğendiğiniz ürünleri sepete ekleyin, siparişi tek mesajla WhatsApp’tan iletin.
            </p>
            <Link
              href="/urunler"
              onClick={closeCart}
              className="mt-2 rounded-lg bg-accent px-6 py-3 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-dim"
            >
              Mağazaya git
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-border overflow-y-auto px-5">
              {lines.map((l) => {
                const shopier = shopierFor(l.product, l.option);
                return (
                  <li key={l.key} className="flex gap-4 py-5">
                    <Link
                      href={`/urunler/${l.product.slug}`}
                      onClick={closeCart}
                      className="relative h-24 w-20 shrink-0 overflow-hidden rounded-[4px] bg-secondary"
                    >
                      <Image src={l.product.image} alt={l.product.name} fill className="object-cover" sizes="80px" />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <p className="line-clamp-2 text-[15px] font-medium leading-snug">{l.product.name}</p>
                      {l.option && <p className="mt-0.5 text-sm text-muted">{l.option}</p>}
                      {l.note && <p className="mt-0.5 truncate text-sm text-muted">“{l.note}”</p>}
                      <div className="mt-auto flex items-center justify-between pt-3">
                        <div className="flex items-center rounded-full border border-border">
                          <button
                            onClick={() => setQty(l.key, l.qty - 1)}
                            aria-label="Adedi azalt"
                            className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-foreground/[0.05]"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-6 text-center text-sm tabular-nums" aria-live="polite">
                            {l.qty}
                          </span>
                          <button
                            onClick={() => setQty(l.key, l.qty + 1)}
                            aria-label="Adedi artır"
                            className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-foreground/[0.05]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="font-semibold tabular-nums">{formatTL(l.unit * l.qty)}</p>
                      </div>
                      <div className="mt-2 flex items-center gap-2 text-[13px]">
                        {shopier && (
                          <a
                            href={shopier}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-10 flex-1 items-center justify-center whitespace-nowrap rounded-lg border border-line bg-card px-2 font-medium text-foreground transition-colors hover:border-steel"
                          >
                            Kart ile öde · Shopier
                          </a>
                        )}
                        <button
                          onClick={() => setQty(l.key, 0)}
                          className="h-10 px-2 text-muted underline underline-offset-4 hover:text-foreground"
                        >
                          Kaldır
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="border-t border-border bg-secondary px-5 py-4">
              <div className="flex items-baseline justify-between">
                <span className="text-muted">Ara toplam</span>
                <span className="text-2xl font-semibold tabular-nums">{formatTL(total)}</span>
              </div>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">
                Kartla ödemede her ürünü kendi butonundan ayrı ödeyin; adedi Shopier’de kontrol edin. Havale /
                EFT’de sepet özetiniz WhatsApp’tan iletilir, IBAN yanıt olarak gelir.
              </p>
              <a
                href={buildWhatsAppLink(orderMessage())}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-line bg-card text-[15px] font-medium text-foreground transition-colors hover:border-foreground/50"
              >
                Havale / EFT ile Sipariş Ver
              </a>
              <button
                onClick={clearCart}
                className="mt-1 min-h-[40px] w-full text-center text-[13px] text-muted underline underline-offset-4 hover:text-foreground"
              >
                Sepeti temizle
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
