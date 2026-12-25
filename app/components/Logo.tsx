/**
 * Fırçalanmış çelik kalkan + extruder nozul + 3 katmanlı baskı tablası.
 * Zemine doğrudan kaynaşan, arkasında dikdörtgen kutu bulunmayan keskin vektör marka işareti.
 */
export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      {/* Dış çelik kalkan çerçevesi */}
      <path
        d="M18 2.5L31 7.8V17.4C31 24.8 25.5 30.6 18 33.5C10.5 30.6 5 24.8 5 17.4V7.8L18 2.5Z"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinejoin="round"
        fill="rgba(14, 21, 36, 0.55)"
      />
      {/* İç metalik pah çizgisi */}
      <path
        d="M18 4.9L28.7 9.3V17.2C28.7 23.4 24.2 28.4 18 31C11.8 28.4 7.3 23.4 7.3 17.2V9.3L18 4.9Z"
        stroke="rgba(220, 228, 240, 0.24)"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      {/* Extruder gövdesi ve nozul ucu */}
      <rect x="13.5" y="9" width="9" height="4.2" rx="1" fill="currentColor" />
      <path d="M14.6 13.8H21.4L19.4 18.2H16.6L14.6 13.8Z" fill="currentColor" />
      <path d="M17.1 18.4H18.9L18 20.6L17.1 18.4Z" fill="#7FA6D1" />
      {/* 3 katmanlı baskı tablası */}
      <rect x="13.2" y="22.1" width="9.6" height="1.6" rx="0.8" fill="#7FA6D1" />
      <rect x="11.4" y="24.6" width="13.2" height="1.6" rx="0.8" fill="currentColor" opacity="0.84" />
      <rect x="10.2" y="27.1" width="15.6" height="1.6" rx="0.8" fill="currentColor" opacity="0.52" />
    </svg>
  );
}

export default function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark className="h-8 w-8 shrink-0 text-accent" />
      <span className="text-[1.22rem] font-semibold leading-none tracking-[0.06em] text-foreground">
        NEXA<span className="text-steel">3D</span>
      </span>
    </span>
  );
}
