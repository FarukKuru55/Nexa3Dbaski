import Link from "next/link";
import { InstagramIcon, MailIcon } from "./SocialIcons";
import { LogoMark } from "@/app/components/Logo";
import { categories, products } from "@/lib/products";
import { buildWhatsAppLink, defaultBustMessage } from "@/data/bust";

const col = "flex flex-col gap-3 text-[15px]";
const link = "text-muted transition-colors hover:text-accent";
const heading = "mb-4 text-sm font-medium text-foreground";

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-border bg-secondary">
      <div className="mx-auto max-w-7xl px-4 pb-8 pt-14 md:px-8 md:pt-20">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <p className="font-serif text-2xl italic leading-snug text-foreground md:text-[1.7rem]">
              Samsun’da tasarlanır, katman katman basılır.
            </p>
            <p className="mt-4 max-w-sm text-[15px] text-muted">
              Vazo ve saksılardan kişiye özel hediyelere, fotoğraftan portre büste kadar her şey atölyemizde üretilir.
            </p>
          </div>

          <div>
            <h4 className={heading}>Mağaza</h4>
            <div className={col}>
              <Link href="/urunler" className={link}>Tüm ürünler ({products.length})</Link>
              {categories.map((c) => (
                <Link key={c} href={`/urunler?kategori=${encodeURIComponent(c)}`} className={link}>
                  {c}
                </Link>
              ))}
              <Link href="/favoriler" className={link}>Favorilerim</Link>
            </div>
          </div>

          <div>
            <h4 className={heading}>Hizmetler</h4>
            <div className={col}>
              <Link href="/ozel-bust" className={link}>Kişiye özel 3D büst</Link>
              <Link href="/ozel-tablo" className={link}>3D Tablo</Link>
              <Link href="/iletisim" className={link}>Özel baskı teklifi</Link>
              <Link href="/#atolye" className={link}>Nasıl çalışıyoruz</Link>
            </div>
          </div>

          <div>
            <h4 className={heading}>İletişim</h4>
            <div className={col}>
              <Link href="mailto:info@nexa3dbaski.com" className={`${link} flex items-center gap-2`}>
                <MailIcon className="h-4 w-4 text-accent" /> info@nexa3dbaski.com
              </Link>
              <Link
                href="https://www.instagram.com/nexa3dbaski/"
                target="_blank"
                className={`${link} flex items-center gap-2`}
              >
                <InstagramIcon className="h-4 w-4 text-accent" /> @nexa3dbaski
              </Link>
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
          <div className="flex items-center gap-4 text-accent/70">
            <LogoMark className="h-16 w-auto md:h-24" />
            <span className="text-[clamp(3rem,11vw,7.5rem)] font-semibold leading-none tracking-[-0.06em] text-foreground/90">
              nexa3d
            </span>
          </div>
          <p className="text-xs text-muted">
            © 2026 Nexa3D Baskı. Ürünlerin ödemesi Shopier üzerinden yapılır.
          </p>
        </div>
      </div>
    </footer>
  );
}
