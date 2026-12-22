import Link from "next/link";
import { products } from "@/lib/products";

export default function AnnouncementBar() {
  const deal = products.find((p) => p.discountBadge && p.oldPrice);
  return (
    <div className="border-b border-border bg-secondary/80 text-[13px] text-muted">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 md:px-8">
        <p>Samsun içi 24 saatte teslimat, Türkiye’ye kargo</p>
        {deal && (
          <Link
            href={`/urunler/${deal.slug}`}
            className="hidden text-foreground underline decoration-accent/60 underline-offset-4 transition-colors hover:text-accent sm:block"
          >
            {deal.name} şimdi {deal.price} ({deal.discountBadge?.replace("İndirim", "indirim")})
          </Link>
        )}
      </div>
    </div>
  );
}
