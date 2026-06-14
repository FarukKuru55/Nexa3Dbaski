import Link from "next/link";
import { InstagramIcon, MailIcon } from "./SocialIcons";

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-border bg-primary">
      <div className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-16">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="font-heading text-2xl uppercase tracking-widest text-foreground">
                NEXA
              </span>
              <span className="font-heading text-2xl uppercase tracking-widest text-accent">
                3D
              </span>
            </div>
            <p className="max-w-xs text-sm leading-relaxed text-muted">
              Samsun&apos;da endüstriyel kalitede 3D baskı, özel tasarım ve prototipleme
              çözümleri sunuyoruz. Boyutsal doğruluk ve hızlı teslimat garantisi.
            </p>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-foreground">
              Hızlı Erişim
            </h4>
            <div className="flex flex-col gap-3">
              <Link
                href="/urunler"
                className="text-sm text-muted transition-colors hover:text-accent"
              >
                Ürünler
              </Link>
              <Link
                href="/#features"
                className="text-sm text-muted transition-colors hover:text-accent"
              >
                Neden Biz?
              </Link>
              <Link
                href="/iletisim"
                className="text-sm text-muted transition-colors hover:text-accent"
              >
                İletişim
              </Link>
            </div>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-foreground">
              İletişim
            </h4>
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 text-sm text-muted">
                <MailIcon className="h-4 w-4 text-accent" />
                <Link
                  href="mailto:info@nexa3dbaski.com"
                  className="transition-colors hover:text-accent"
                >
                  info@nexa3dbaski.com
                </Link>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted">
                <InstagramIcon className="h-4 w-4 text-accent" />
                <Link
                  href="https://www.instagram.com/nexa3dbaski/"
                  target="_blank"
                  className="transition-colors hover:text-accent"
                >
                  @nexa3dbaski
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center gap-4 border-t border-border pt-8 md:flex-row md:justify-between">
          <p className="text-xs text-muted">
            &copy; 2026 Nexa3D Baskı. Tüm hakları saklıdır.
          </p>
          <div className="flex items-center gap-4">
            <Link
              href="https://www.instagram.com/nexa3dbaski/"
              target="_blank"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted transition-all hover:border-accent/50 hover:text-accent hover:shadow-[0_0_12px_-3px_rgba(59,130,246,0.4)]"
            >
              <InstagramIcon className="h-4 w-4" />
            </Link>
            <Link
              href="mailto:info@nexa3dbaski.com"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted transition-all hover:border-accent/50 hover:text-accent hover:shadow-[0_0_12px_-3px_rgba(59,130,246,0.4)]"
            >
              <MailIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}