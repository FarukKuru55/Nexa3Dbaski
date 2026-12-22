import type { Metadata } from "next";
import { Bricolage_Grotesque, Newsreader } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import GridBackground from "@/app/components/GridBackground";
import AnnouncementBar from "@/app/components/AnnouncementBar";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";
import CartDrawer from "@/app/components/CartDrawer";
import SearchOverlay from "@/app/components/SearchOverlay";
import QuickView from "@/app/components/QuickView";
import WhatsAppButton from "@/app/components/WhatsAppButton";
import { SITE_URL } from "@/lib/products";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin", "latin-ext"],
  axes: ["opsz"],
  display: "swap",
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
  display: "swap",
});

const title = "Nexa3D Baskı | Samsun 3D baskı, dekor ve kişiye özel hediyeler";
const description =
  "Samsun'da tasarlanıp basılan vazolar, saksılar, kişiye özel hediyeler ve fotoğraftan 3D portre büst. Hızlı teslimat, Türkiye'ye kargo.";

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
      className={`${bricolage.variable} ${newsreader.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background" suppressHydrationWarning={true}>
        <GridBackground />
        <div className="relative z-10 flex flex-1 flex-col">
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
