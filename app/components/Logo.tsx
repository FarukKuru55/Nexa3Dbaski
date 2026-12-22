// Nexa3D işareti: bir vazonun profilini katman katman kuran altı çizgi.
export function LogoMark({ className = "h-6 w-auto" }: { className?: string }) {
  const widths = [8, 14, 20, 18, 12, 15];
  return (
    <svg viewBox="0 0 24 26" className={className} fill="currentColor" aria-hidden="true">
      {widths.map((w, i) => (
        <rect key={i} x={12 - w / 2} y={i * 4} width={w} height={2.4} rx={1.2} />
      ))}
    </svg>
  );
}

export default function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark className="h-6 w-auto text-accent" />
      <span className="text-[1.45rem] font-semibold leading-none tracking-[-0.045em] text-foreground">
        nexa3d
      </span>
    </span>
  );
}
