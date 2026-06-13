import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import products from "@/data/products.json";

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
    <div className="mx-auto max-w-7xl px-8 py-16">
      <nav className="mb-8 flex items-center gap-2 text-sm text-muted">
        <Link href="/" className="transition-colors hover:text-accent">
          Ana Sayfa
        </Link>
        <span>/</span>
        <Link href="/urunler" className="transition-colors hover:text-accent">
          Ürünler
        </Link>
        <span>/</span>
        <span className="text-foreground">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 items-start gap-12 md:grid-cols-2">
        <div className="relative aspect-square w-full overflow-hidden rounded-lg border border-border bg-card">
          <Image
            src={product.image}
            alt={product.name}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 50vw"
            priority
          />
        </div>

        <div className="flex flex-col gap-6">
          {product.category && (
            <span className="w-fit rounded-full bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
              {product.category}
            </span>
          )}
          <h1 className="font-heading text-4xl text-foreground md:text-5xl">
            {product.name}
          </h1>
          <p className="text-lg text-muted">{product.description}</p>
          <p className="text-3xl font-bold text-accent">{product.price}</p>
          <a
            href={product.shopierLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block w-fit rounded-md bg-accent px-8 py-4 text-lg font-semibold text-white transition-colors hover:bg-accent-dim"
          >
            Shopier&apos;den Satın Al
          </a>
        </div>
      </div>

      <section className="mt-24">
        <h2 className="mb-8 font-heading text-3xl text-foreground">
          Diğer Ürünler
        </h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {otherProducts.map((other) => (
            <Link
              key={other.id}
              href={`/urunler/${other.slug}`}
              className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-shadow hover:shadow-[0_0_0_1px_var(--color-accent)]"
            >
              <div className="relative aspect-square w-full">
                <Image
                  src={other.image}
                  alt={other.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-base font-bold text-foreground group-hover:text-accent transition-colors">
                  {other.name}
                </h3>
                <p className="mt-1 text-sm text-muted">{other.price}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}