"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { buildWhatsAppLink } from "@/data/bust";

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413" />
    </svg>
  );
}

const CONTROLS = "a, button, input, textarea, select, summary";

const TEXT = "p, h1, h2, h3, li, dt, dd, label";

/** Öğenin yazı satırlarından biri verilen alana değiyor mu? */
function textTouches(node: Element, r: DOMRect) {
  const range = document.createRange();
  range.selectNodeContents(node);
  return [...range.getClientRects()].some(
    (t) => t.width > 0 && t.left < r.right && t.right > r.left && t.top < r.bottom && t.bottom > r.top,
  );
}

/** Butonun altında tıklanabilir bir öğe ya da okunacak yazı var mı? (Büyük görsel kartlar engel sayılmaz.) */
function coversControl(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      const x = r.left + (r.width * i) / 3;
      const y = r.top + (r.height * j) / 3;
      for (const hit of document.elementsFromPoint(x, y)) {
        if (hit.matches(TEXT) && textTouches(hit, r)) return true;
        const control = hit.closest(CONTROLS);
        if (!control || el.contains(control)) continue;
        if (control.getBoundingClientRect().height < 100) return true;
      }
    }
  }
  return false;
}

export default function WhatsAppButton() {
  const [mounted, setMounted] = useState(false);
  const [covering, setCovering] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 2000);
    return () => clearTimeout(timer);
  }, []);

  // Mobilde başka bir butonun veya form alanının üstüne geldiğinde geri çekil
  useEffect(() => {
    if (!mounted) return;
    const mobile = window.matchMedia("(max-width: 1023px)");
    let timer: ReturnType<typeof setTimeout> | undefined;
    const check = () => {
      timer = undefined;
      const el = boxRef.current;
      setCovering(Boolean(el && el.offsetWidth && mobile.matches && coversControl(el)));
    };
    const schedule = () => {
      timer ??= setTimeout(check, 90);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [mounted, pathname]);

  // Sabit mobil aksiyon çubuğu veya kendi WhatsApp butonu olan sayfalarda mobilde gizle
  let visibility = "";
  if (pathname?.startsWith("/ozel-bust") || pathname?.startsWith("/ozel-tablo")) {
    visibility = "hidden lg:block";
  } else if (pathname?.startsWith("/urunler/") || pathname?.startsWith("/iletisim")) {
    visibility = "hidden md:block";
  }
  const shown = mounted && !covering;

  return (
    <div
      ref={boxRef}
      className={`fixed bottom-4 right-4 z-30 transition-opacity duration-200 ease-out md:bottom-6 md:right-6 ${visibility} ${
        shown ? "opacity-100" : "pointer-events-none invisible opacity-0"
      }`}
    >
      <a
        href={buildWhatsAppLink("Merhaba, özel bir 3D tasarım hakkında bilgi almak istiyorum.")}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex h-12 w-12 items-center justify-center rounded-full bg-[#25d366] shadow-[0_10px_28px_-6px_rgb(var(--shade)/0.7)] transition-transform duration-200 hover:scale-105 md:h-14 md:w-14"
        aria-label="WhatsApp ile iletişime geçin"
      >
        <WhatsAppIcon className="h-6 w-6 text-white md:h-7 md:w-7" />
      </a>
    </div>
  );
}
