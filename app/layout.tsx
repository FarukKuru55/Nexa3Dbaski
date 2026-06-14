import type { Metadata } from "next";
import { Inter, Anton, JetBrains_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";
import GridBackground from "@/app/components/GridBackground";
import TrustBar from "@/app/components/TrustBar";
import MarketingModal from "@/app/components/MarketingModal";
import WhatsAppButton from "@/app/components/WhatsAppButton";

const inter = Inter({ 
  variable: "--font-inter",
  subsets: ["latin"],
});

const anton = Anton({
  weight: "400",
  variable: "--font-anton",
  subsets: ["latin"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Nexa3D Baskı | Endüstriyel 3D Baskı Çözümleri",
  description:
    "Samsun'da endüstriyel kalitede 3D baskı, özel tasarım ve prototipleme çözümleri. Boyutsal doğruluk, fonksiyonel materyal portföyü ve ölçeklenebilir üretim.",
  openGraph: {
    title: "Nexa3D Baskı | Endüstriyel 3D Baskı Çözümleri",
    description:
      "Samsun'da endüstriyel kalitede 3D baskı, özel tasarım ve prototipleme çözümleri.",
    url: "https://nexa3d.com.tr",
    siteName: "Nexa3D Baskı",
    locale: "tr_TR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Nexa3D Baskı | Endüstriyel 3D Baskı Çözümleri",
    description:
      "Samsun'da endüstriyel kalitede 3D baskı, özel tasarım ve prototipleme çözümleri.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="tr"
      className={`${inter.variable} ${anton.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <body 
        className="min-h-full flex flex-col bg-background"
        suppressHydrationWarning={true}
      >
        <GridBackground />
        <Navbar />
        <main className="relative z-10 flex-1">{children}</main>
        <TrustBar />
        <Footer />
        <MarketingModal />
        <WhatsAppButton />
        <Analytics />
      </body>
    </html>
  );
}