import { SPOTS, type Spot } from "@/lib/studio";

/**
 * Alt sayfaların ortak kabuğu: ana sayfadaki baskı tablası ızgarası ve spot ışığının sakin, sabit hali.
 * Işık daha kısık durur ve hareket etmez; form ve ürünler öne çıkar.
 */
export default function StudioPage({
  spot,
  className = "",
  children,
}: {
  spot: Spot;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative isolate">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="sticky top-0 h-[100lvh] overflow-hidden">
          <div className="absolute inset-0 opacity-75" style={{ backgroundImage: SPOTS[spot] }} />
          <div className="build-plate absolute inset-0 opacity-70" />
        </div>
      </div>
      <div className={`mx-auto max-w-7xl px-4 pt-5 md:px-8 md:pt-9 ${className}`}>{children}</div>
    </div>
  );
}
