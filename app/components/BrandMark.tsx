import { useId } from "react";

/**
 * Marka işareti: üst yüzey + iki katman dilimi olarak kesilmiş izometrik küp.
 * Boyutu className ile verilir. Aynı çizim app/icon.svg ve app/favicon.ico içinde de var;
 * biri değişirse diğerleri de güncellenmeli.
 */
export function BrandMark({ className = "h-6 w-6" }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="2" y1="0" x2="22" y2="0">
          <stop stopColor="#DCE4F0" />
          <stop offset=".5" stopColor="#C3D2E6" />
          <stop offset=".5" stopColor="#7FA6D1" />
          <stop offset="1" stopColor="#6F98C7" />
        </linearGradient>
      </defs>
      <path d="M12 .8L22 6.2L12 11.6L2 6.2Z" fill="#DCE4F0" />
      <path d="M2 8.4L12 13.8L22 8.4V12.2L12 17.6L2 12.2Z" fill={`url(#${id})`} />
      <path d="M2 14.2L12 19.6L22 14.2V18L12 23.4L2 18Z" fill={`url(#${id})`} />
    </svg>
  );
}

/** İşaret + NEXA3D yazısı. Tüm oranlar em cinsinden: boyut yalnızca font-size ile değişir. */
export default function BrandLogo({ className = "text-[20px]" }: { className?: string }) {
  return (
    <span className={`brand ${className}`}>
      <BrandMark className="brand-mark" />
      <span className="flex">
        <span className="brand-nexa">NEXA</span>
        <span className="brand-3d">3D</span>
      </span>
    </span>
  );
}
