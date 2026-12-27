import type { Metadata } from "next";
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
import { SITE_URL } from "@/lib/products";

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
    images: [ogImage("bust", "/images/bust.png")],
  },
  twitter: { card: "summary_large_image", title, description },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="tr"
      data-scroll-behavior="smooth"
      className={`${bricolage.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background" suppressHydrationWarning={true}>
        <div className="relative flex flex-1 flex-col">
          <AnnouncementBar />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </div>
        <CartDrawer />
        <SearchOverlay />
        <QuickView />
        <WhatsAppButton />
        <Analytics />
      </body>
    </html>
  );
}
