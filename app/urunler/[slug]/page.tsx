import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import products from "@/data/products.json";
import ProductPriceSelector from "@/app/components/ProductPriceSelector";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return products.map((product) => ({
    slug: product.slug,
  }));
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = products.find((p) => p.slug === slug);
  if (!product) {
    return { title: "Ürün Bulunamadı | Nexa3D Baskı" };
  }
  return {
    title: `${product.name} | Nexa3D Baskı`,
    description: product.description,
    openGraph: {
      title: `${product.name} | Nexa3D Baskı`,
      description: product.description,
      url: `https://nexa3d.com.tr/urunler/${product.slug}`,
      type: "website",
    },
  };
}

export default async function ProductDetail({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = products.find((p) => p.slug === slug);

  if (!product) {
    notFound();
  }

  const otherProducts = products.filter((p) => p.id !== product.id).slice(0, 3);

  return (
    <div className="relative mx-auto max-w-7xl px-4 pt-28 pb-8 md:px-8 md:pt-36 md:pb-16">
      <div className="pointer-events-none absolute -top-20 right-0 h-[400px] w-[400px] rounded-full bg-accent/5 blur-[120px]" />

      <nav className="relative z-10 mb-8 flex items-center gap-2 text-sm text-muted">
        <Link href="/" className="transition-colors hover:text-accent">
          Ana Sayfa
        </Link>
        <span className="text-border">/</span>
        <Link href="/urunler" className="transition-colors hover:text-accent">
          Ürünler
        </Link>
        <span className="text-border">/</span>
        <span className="text-foreground">{product.name}</span>
      </nav>

      <div className="relative z-10 grid grid-cols-1 items-start gap-12 md:grid-cols-2">
        <div className={`grid gap-3 ${(product.images && product.images.length > 1) ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {(product.images && product.images.length > 0 ? product.images : [product.image]).map((img: string, idx: number) => (
            <div key={idx} className="relative aspect-square w-full overflow-hidden rounded-2xl border border-border bg-card shadow-xl shadow-black/20">
              <Image
                src={img}
                alt={`${product.name} - ${idx + 1}`}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 50vw, 25vw"
                priority={idx === 0}
              />
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-5">
          <Link
            href="/urunler"
            className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs text-muted transition-colors hover:border-accent/50 hover:text-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Ürünlere Dön
          </Link>

          {product.category && (
            <span className="w-fit rounded-full bg-accent/10 px-4 py-1.5 text-xs font-medium uppercase tracking-wider text-accent">
              {product.category}
            </span>
          )}
          <h1 className="font-heading text-3xl text-foreground md:text-4xl md:text-5xl">
            {product.name}
          </h1>
          
          {/* İNDİRİM ROZETİ VE ESKİ FİYAT BURAYA EKLENİYOR */}
          {((product as any).discountBadge || (product as any).oldPrice) && (
            <div className="flex items-center gap-3 my-2">
              {(product as any).discountBadge && (
                <span className="rounded-md bg-red-500/10 px-2 py-1 text-xs font-bold text-red-500">
                  {(product as any).discountBadge}
                </span>
              )}
              {(product as any).oldPrice && (
                <span className="text-lg font-medium text-muted-foreground line-through decoration-red-500/50">
                  {(product as any).oldPrice}
                </span>
              )}
            </div>
          )}

          <p className="whitespace-pre-wrap text-muted">{product.description}</p>
        

          <ProductPriceSelector
            price={product.price}
           shopierLink={product.shopierLink || ""}
            priceOptions={(product as Record<string, unknown>).priceOptions as { label: string; price: string; shopierLink: string }[] | undefined}
          />
        </div>
      </div>

      <section className="relative z-10 mt-24">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="font-heading text-3xl text-foreground">
            Diğer Ürünler
          </h2>
          <Link
            href="/urunler"
            className="text-sm text-muted transition-colors hover:text-accent"
          >
            Tümünü Gör →
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {otherProducts.map((other) => (
            <Link
              key={other.id}
              href={`/urunler/${other.slug}`}
              className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-all duration-300 hover:border-accent/40 hover:shadow-[0_0_30px_-5px_rgba(59,130,246,0.15)]"
            >
              <div className="relative aspect-square w-full overflow-hidden">
                <Image
                  src={other.image}
                  alt={other.name}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-base font-bold text-foreground group-hover:text-accent transition-colors">
                  {other.name}
                </h3>
                
                {/* DİĞER ÜRÜNLER İÇİN İNDİRİM VE ESKİ FİYAT EKLENİYOR */}
                <div className="mt-1 flex items-center gap-2">
                  <p className="text-sm font-semibold text-accent">{other.price}</p>
                  {(other as any).oldPrice && (
                    <p className="text-xs font-medium text-muted-foreground line-through decoration-red-500/50">
                      {(other as any).oldPrice}
                    </p>
                  )}
                </div>
                
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}