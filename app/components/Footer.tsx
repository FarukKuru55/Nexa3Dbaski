import Link from "next/link";
import { InstagramIcon, MailIcon } from "./SocialIcons";
import { LogoMark } from "@/app/components/Logo";
import { categories, products } from "@/lib/products";
import { buildWhatsAppLink, defaultBustMessage } from "@/data/bust";

const col = "flex flex-col gap-3 text-[15px]";
const link = "text-muted transition-colors hover:text-foreground";
const heading = "mb-4 text-[11px] font-medium uppercase tracking-[0.16em] text-foreground/90";

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-border bg-secondary">
      <div className="mx-auto max-w-7xl px-4 pb-8 pt-14 md:px-8 md:pt-20">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-steel">
              Samsun 3D Baskı Atölyesi
            </p>
            <p className="mt-3 text-2xl font-medium leading-snug tracking-[-0.03em] text-foreground md:text-[1.75rem]">
              Katman katman tasarlanır, kontrol edilir ve basılır.
            </p>
            <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-muted">
              Dekoratif vazolar, kişiye özel portre büstler, 4 renkli 3D kabartma tablolar ve
              STL/STEP özel baskılar tek çatı altında üretilir.
            </p>
          </div>

          <div>
            <h4 className={heading}>Mağaza</h4>
            <div className={col}>
              <Link href="/urunler" className={link}>
                Tüm ürünler ({products.length})
              </Link>
              {categories.map((c) => (
                <Link
                  key={c}
                  href={`/urunler?kategori=${encodeURIComponent(c)}`}
                  className={link}
                >
                  {c}
                </Link>
              ))}
              <Link href="/favoriler" className={link}>
                Favorilerim
              </Link>
            </div>
          </div>

          <div>
            <h4 className={heading}>Hizmetler</h4>
            <div className={col}>
              <Link href="/ozel-bust" className={link}>
                Kişiye özel 3D büst
              </Link>
              <Link href="/ozel-tablo" className={link}>
                3D Kabartma Tablo
              </Link>
              <Link href="/iletisim" className={link}>
                STL / STEP özel baskı
              </Link>
              <Link href="/#atolye" className={link}>
                Nasıl çalışıyoruz
              </Link>
            </div>
          </div>

          <div>
            <h4 className={heading}>İletişim</h4>
            <div className={col}>
              <a
                href="mailto:info@nexa3dbaski.com"
                className={`${link} flex items-center gap-2`}
              >
                <MailIcon className="h-4 w-4 text-steel" /> info@nexa3dbaski.com
              </a>
              <a
                href="https://www.instagram.com/nexa3dbaski/"
                target="_blank"
                rel="noopener noreferrer"
                className={`${link} flex items-center gap-2`}
              >
                <InstagramIcon className="h-4 w-4 text-steel" /> @nexa3dbaski
              </a>
              <a
                href={buildWhatsAppLink(defaultBustMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className={link}
              >
                WhatsApp ile yazın
              </a>
              <p className="text-muted">Samsun, Türkiye</p>
            </div>
          </div>
        </div>

        <div className="layer-rule mt-14" />

        <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="flex items-center gap-4 text-accent/85">
            <LogoMark className="h-14 w-14 md:h-20 md:w-20" />
            <span className="text-[clamp(2.6rem,9.5vw,6.2rem)] font-semibold leading-none tracking-[0.02em] text-foreground/90">
              NEXA<span className="text-steel">3D</span>
            </span>
          </div>
          <p className="text-xs text-muted">
            © 2026 Nexa3D Baskı · Kart (Shopier) ve Havale/EFT ödeme seçenekleri.
          </p>
        </div>
      </div>
    </footer>
  );
}
