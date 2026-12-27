import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import ProductGallery from "./ProductGallery";
import BuyBox from "./BuyBox";
import ProductCard from "@/app/components/ProductCard";
import { ogImage } from "@/lib/og";
import { SITE_URL, findProduct, productImages, products } from "@/lib/products";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = findProduct(slug);
  if (!product) return { title: "Ürün bulunamadı | Nexa3D Baskı" };
  return {
    title: `${product.name} | Nexa3D Baskı`,
    description: product.description,
    alternates: { canonical: `/urunler/${product.slug}` },
    openGraph: {
      title: `${product.name} | Nexa3D Baskı`,
      description: product.description,
      url: `${SITE_URL}/urunler/${product.slug}`,
      images: [ogImage(product.slug, product.image)],
      type: "website",
    },
  };
}

const details = [
  { label: "Üretim", value: "Samsun’daki atölyemizde 3D yazıcıda basılır." },
  { label: "Teslimat", value: "Samsun içi 24 saatte, diğer şehirlere kargo." },
  { label: "Ödeme", value: "Kart (Shopier) veya Havale/EFT ile ödeme." },
];

export default async function ProductDetail({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = findProduct(slug);
  if (!product) notFound();

  const related = [
    ...products.filter((p) => p.id !== product.id && p.category === product.category),
    ...products.filter((p) => p.id !== product.id && p.category !== product.category),
  ].slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: productImages(product).map((i) => `${SITE_URL}${i}`),
    brand: { "@type": "Brand", name: "Nexa3D Baskı" },
    offers: {
      "@type": "Offer",
      priceCurrency: "TRY",
      price: product.price.replace(/[^\d]/g, ""),
      availability: "https://schema.org/InStock",
      url: `${SITE_URL}/urunler/${product.slug}`,
    },
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-8 pt-6 md:px-8 md:pt-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav aria-label="Konum" className="mb-4 md:mb-6 flex flex-wrap items-center gap-2 text-sm text-muted">
        <Link href="/" className="hover:text-steel">Ana sayfa</Link>
        <span aria-hidden="true">/</span>
        <Link href="/urunler" className="hover:text-steel">Mağaza</Link>
        <span aria-hidden="true">/</span>
        <Link href={`/urunler?kategori=${encodeURIComponent(product.category)}`} className="hover:text-steel">
          {product.category}
        </Link>
      </nav>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-14">
        <div className="md:col-span-7">
          <ProductGallery
            images={productImages(product)}
            name={product.name}
            modelUrl={product.modelUrl}
          />
        </div>

        <div className="md:col-span-5">
          <div className="md:sticky md:top-24">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-steel">
              {product.category}
            </p>
            <h1 className="mt-2 text-3xl leading-[1.04] tracking-[-0.03em] sm:text-4xl md:text-5xl">
              {product.name}
            </h1>

            <BuyBox product={product} />

            <p className="mt-8 whitespace-pre-wrap text-[15px] leading-relaxed text-foreground/80">
              {product.description}
            </p>

            <dl className="mt-8 border-t border-border">
              {details.map((d) => (
                <div key={d.label} className="grid grid-cols-[6rem_1fr] gap-4 border-b border-border py-3.5 text-[15px]">
                  <dt className="text-muted">{d.label}</dt>
                  <dd>{d.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      <section className="mt-24">
        <h2 className="mb-8 text-3xl md:text-4xl">Bunlara da göz atın</h2>
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
          {related.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
