import Link from "next/link";
import { InstagramIcon, MailIcon } from "./SocialIcons";
import BrandLogo from "@/app/components/BrandMark";
import { categoriesOf } from "@/lib/products";
import { getProducts } from "@/lib/shopier";
import { buildWhatsAppLink, defaultBustMessage } from "@/data/bust";

const col = "flex flex-col gap-3 text-[15px]";
const link = "text-foreground/65 transition-colors hover:text-steel";
const heading = "mb-4 text-[15px] font-semibold tracking-[-0.01em] text-foreground";

export default async function Footer() {
  const products = await getProducts();

  return (
    <footer className="mt-16 border-t border-line bg-[radial-gradient(60%_90%_at_82%_0%,rgba(74,112,166,0.2),transparent_72%),linear-gradient(to_bottom,#111b2c,#0a101d)] shadow-[inset_0_1px_0_rgba(232,238,247,0.09)] md:mt-24">
      <div className="mx-auto max-w-7xl px-4 pb-8 pt-12 md:px-8 md:pt-16">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-[1.4fr_1fr_1fr_1.2fr] md:gap-12">
          <div className="col-span-2 md:col-span-1">
            <p className="text-2xl font-semibold leading-[1.1] tracking-[-0.035em] text-foreground md:text-[1.75rem]">
              Katman katman tasarlanır, kontrol edilir ve basılır.
            </p>
            <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-foreground/65">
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
              {categoriesOf(products).map((c) => (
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

          <div className="col-span-2 md:col-span-1">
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

        <div className="layer-rule mt-10 md:mt-14" />

        <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <BrandLogo className="text-[clamp(2.6rem,9.5vw,6.2rem)]" />
          <p className="text-xs text-muted">
            © 2026 Nexa3D Baskı · Kart (Shopier) ve Havale/EFT ödeme seçenekleri.
          </p>
        </div>
      </div>
    </footer>
  );
}
