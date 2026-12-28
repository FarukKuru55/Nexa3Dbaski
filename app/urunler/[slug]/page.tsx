import Link from "next/link";
import { notFound } from "next/navigation";
import { CreditCard, Layers, Truck } from "lucide-react";
import type { Metadata } from "next";
import ProductGallery from "./ProductGallery";
import BuyBox from "./BuyBox";
import ProductCard from "@/app/components/ProductCard";
import StudioPage from "@/app/components/StudioPage";
import { ogImage } from "@/lib/og";
import CatalogSync from "@/app/components/CatalogSync";
import { SITE_URL, parsePrice, productImages } from "@/lib/products";
import { getProducts } from "@/lib/shopier";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

/** Shopier'e sonradan eklenen ürünler ilk ziyarette üretilir, yeniden derleme gerekmez. */
export const dynamicParams = true;
export const revalidate = 300;

export async function generateStaticParams() {
  return (await getProducts()).map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = (await getProducts()).find((p) => p.slug === slug);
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
  { icon: Layers, label: "Üretim", value: "Samsun’daki atölyemizde 3D yazıcıda basılır." },
  { icon: Truck, label: "Teslimat", value: "Samsun içi 24 saatte, diğer şehirlere kargo." },
  { icon: CreditCard, label: "Ödeme", value: "Kart (Shopier) veya Havale/EFT ile ödeme." },
];

export default async function ProductDetail({ params }: ProductPageProps) {
  const { slug } = await params;
  const products = await getProducts();
  const product = products.find((p) => p.slug === slug);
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
    image: productImages(product).map((i) => new URL(i, SITE_URL).href),
    brand: { "@type": "Brand", name: "Nexa3D Baskı" },
    offers: {
      "@type": "Offer",
      priceCurrency: "TRY",
      price: parsePrice(product.price),
      availability: "https://schema.org/InStock",
      url: `${SITE_URL}/urunler/${product.slug}`,
    },
  };

  return (
    <StudioPage spot="raf">
      <CatalogSync products={[product, ...related]} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <nav
        aria-label="Konum"
        className="mb-3 flex flex-wrap items-center gap-2 text-sm text-foreground/65 md:mb-5"
      >
        <Link href="/" className="py-1 transition-colors hover:text-steel">
          Ana sayfa
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/urunler" className="py-1 transition-colors hover:text-steel">
          Mağaza
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href={`/urunler?kategori=${encodeURIComponent(product.category)}`}
          className="py-1 transition-colors hover:text-steel"
        >
          {product.category}
        </Link>
      </nav>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-12 md:gap-8 lg:gap-10">
        <div className="md:sticky md:top-[5.5rem] md:col-span-6 md:self-start lg:col-span-7">
          <ProductGallery
            images={productImages(product)}
            name={product.name}
            modelUrl={product.modelUrl}
          />
        </div>

        <div className="md:col-span-6 lg:col-span-5">
          <div>
            <h1 className="text-[clamp(1.7rem,7.4vw,2.2rem)] font-semibold leading-[1.02] tracking-[-0.04em] lg:text-[2.6rem]">
              {product.name}
            </h1>

            <BuyBox product={product} />

            <p className="mt-6 whitespace-pre-wrap text-[15px] leading-relaxed text-foreground/80">
              {product.description}
            </p>

            <dl className="glass mt-6 divide-y divide-border px-4 sm:px-5">
              {details.map((d) => (
                <div
                  key={d.label}
                  className="grid grid-cols-[6.75rem_1fr] gap-3 py-3.5 text-[15px] leading-snug"
                >
                  <dt className="flex items-center gap-2 self-start text-foreground/65">
                    <d.icon aria-hidden="true" className="h-4 w-4 shrink-0 text-steel" />
                    {d.label}
                  </dt>
                  <dd>{d.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      <section className="mt-16 md:mt-24">
        <h2 className="section-title mb-5 md:mb-8">Bunlara da göz atın</h2>
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4 lg:gap-5">
          {related.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </StudioPage>
  );
}
