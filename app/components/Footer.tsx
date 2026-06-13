import Link from "next/link";
import { InstagramIcon, MailIcon } from "./SocialIcons";

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-border bg-primary px-8 py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 md:flex-row md:justify-between">
        <p className="text-sm text-muted">
          &copy; 2026 Nexa3D Baskı. Tüm hakları saklıdır.
        </p>
        <div className="flex items-center gap-5">
          <Link
            href="https://www.instagram.com/nexa3dbaski/"
            target="_blank"
            className="text-muted transition-colors hover:text-accent"
          >
            <InstagramIcon className="h-7 w-7" />
          </Link>
          <Link
            href="mailto:info@nexa3dbaski.com"
            className="text-muted transition-colors hover:text-accent"
          >
            <MailIcon className="h-7 w-7" />
          </Link>
        </div>
      </div>
    </footer>
  );
}