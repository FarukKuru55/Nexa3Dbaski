import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import AnnouncementBar from "@/app/components/AnnouncementBar";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";
import CartDrawer from "@/app/components/CartDrawer";
import SearchOverlay from "@/app/components/SearchOverlay";
import QuickView from "@/app/components/QuickView";
import WhatsAppButton from "@/app/components/WhatsAppButton";
import { ogImage } from "@/lib/og";
import CatalogSync from "@/app/components/CatalogSync";
import { SITE_URL } from "@/lib/products";
import { getProducts } from "@/lib/shopier";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin", "latin-ext"],
  axes: ["opsz"],
  display: "swap",
});

const title = "Nexa3D Baskı | Samsun 3D baskı, portre büst ve 3D kabartma tablo";
const description =
  "Samsun'da tasarlanıp basılan 3D dekor ürünleri, fotoğraftan kişiye özel 3D portre büst, 4 renkli 3D kabartma tablo ve STL/STEP özel baskı. Türkiye'ye kargo.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  openGraph: {
    title,
    description,
    url: SITE_URL,
    siteName: "Nexa3D Baskı",
    locale: "tr_TR",
    type: "website",
    images: [{ ...ogImage("nexa3d", "/images/og-image.jpg"), alt: "Nexa 3D Baskı: kişiye özel 3D portre büst" }],
  },
  twitter: { card: "summary_large_image", title, description },
  icons: {
    icon: [{ url: "/images/favicon.png", type: "image/png", sizes: "512x512" }],
    apple: [{ url: "/images/apple-touch-icon.png", sizes: "180x180" }],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#0B162C" };

/** Shopier ürünleri en geç 5 dakikada bir tazelenir. */
export const revalidate = 300;

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const products = await getProducts();

  return (
    <html
      lang="tr"
      data-scroll-behavior="smooth"
      className={`${bricolage.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background" suppressHydrationWarning={true}>
        <CatalogSync products={products} />
        <div className="relative flex flex-1 flex-col">
          <AnnouncementBar />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </div>
        <CartDrawer />
        <SearchOverlay products={products} />
        <QuickView />
        <WhatsAppButton />
        <Analytics />
      </body>
    </html>
  );
}
