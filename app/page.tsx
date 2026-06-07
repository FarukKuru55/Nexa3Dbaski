"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Crosshair, Gem, Zap, Mail } from "lucide-react";

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

import Navbar from "@/app/components/Navbar";
import products from "@/data/products.json";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
};

const features = [
  {
    icon: Crosshair,
    title: "Boyutsal Doğruluk & Tolerans",
    desc: "Mekanik parçalardan estetik modellere kadar tüm üretim süreçlerinde yüksek katman hassasiyeti sağlıyoruz. Parçalarınız montaj hatlarında sıfır hata ile çalışacak boyutsal doğruluğa sahiptir.",
  },
  {
    icon: Gem,
    title: "Fonksiyonel Materyal Portföyü",
    desc: "Sadece görsel prototipler değil; kullanım amacına göre yüksek mukavemetli, esnek veya sıcaklığa dayanıklı mühendislik filamentleri işliyoruz. Projenize en uygun endüstriyel malzemeyi seçiyoruz.",
  },
  {
    icon: Zap,
    title: "Esnek ve Ölçeklenebilir Üretim",
    desc: "Tek bir özel tasarım talebinden, düşük ve orta ölçekli seri üretim hatlarına kadar kalıp maliyeti olmadan üretim yapıyoruz. Projelerinizi geleneksel yöntemlere kıyasla günler öncesinden teslim ediyoruz.",
  },
];

const subtitles = ["3D Baskı", "Özel Tasarım", "Otonom Üretim"];

export default function Home() {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [currentSubtitle, setCurrentSubtitle] = useState(0);

  useEffect(() => {
    const imageInterval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % products.length);
    }, 6000);
    return () => clearInterval(imageInterval);
  }, []);

  useEffect(() => {
    const subtitleInterval = setInterval(() => {
      setCurrentSubtitle((prev) => (prev + 1) % subtitles.length);
    }, 3000);
    return () => clearInterval(subtitleInterval);
  }, []);

  return (
    <div className="min-h-screen bg-background font-sans relative">
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(15,23,42,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(15,23,42,0.03) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      <Navbar />

      <motion.section
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0, y: 40 },
          visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
        }}
        className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-8 py-24 md:min-h-[75vh] md:grid-cols-2 md:gap-16"
      >
        <div className="flex flex-col items-center text-center md:items-start md:text-left">
          <motion.h1
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            transition={{ duration: 0.5 }}
            className="text-4xl font-bold bg-gradient-to-r from-slate-900 via-blue-800 to-blue-500 bg-clip-text text-transparent leading-tight pb-2 font-heading md:text-7xl"
          >
            Fikirden Gerçeğe,
            <br />
            Milimetrik Hassasiyet.
          </motion.h1>
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            transition={{ duration: 0.5, delay: 0.15 }}
            className="mt-6"
          >
            <AnimatePresence mode="wait">
              <motion.p
                key={currentSubtitle}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3 }}
                className="max-w-xl text-lg text-slate-600"
              >
                Endüstriyel kalitede {subtitles[currentSubtitle]} ve özel tasarım çözümleri.
              </motion.p>
            </AnimatePresence>
          </motion.div>
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <motion.div whileHover={{ scale: 1.05 }} transition={{ type: "spring", stiffness: 300 }}>
              <Link
                href="/urunler"
                className="inline-block w-fit rounded-md bg-primary p-4 text-lg font-medium text-white"
              >
                Tüm Ürünleri Gör
              </Link>
            </motion.div>
          </motion.div>
        </div>
        <motion.div
          animate={{ y: [0, -20, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="flex items-center justify-center drop-shadow-2xl"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={currentImageIndex}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
            >
              <Image
                src={products[currentImageIndex].image}
                width={800}
                height={800}
                alt={products[currentImageIndex].name}
                className="h-auto w-[80%] max-w-lg md:w-full"
                priority
              />
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </motion.section>

      <motion.section
        id="products"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.1 }}
        variants={{
          hidden: { opacity: 0, y: 40 },
          visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
        }}
        className="relative z-10 mx-auto max-w-7xl px-8 pb-20"
      >
        <h2 className="mb-10 text-center font-heading text-4xl text-primary md:text-5xl">
          ÖNE ÇIKAN PROJELER
        </h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {products.map((product, i) => (
            <motion.div
              key={product.id}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="flex flex-col overflow-hidden rounded-lg bg-white shadow-md"
            >
              <div className="relative aspect-square w-full">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-base font-bold text-primary">
                  {product.name}
                </h3>
                <p className="mt-1 text-sm text-slate-600">{product.price}</p>
                <motion.div whileHover={{ scale: 1.05 }} transition={{ type: "spring", stiffness: 300 }}>
                  <Link
                    href={product.shopierLink}
                    className="mt-4 block w-full bg-accent py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-blue-700"
                  >
                    Satın Al
                  </Link>
                </motion.div>
              </div>
            </motion.div>
          ))}
        </div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-8 flex justify-center"
        >
          <motion.div whileHover={{ scale: 1.05 }} transition={{ type: "spring", stiffness: 300 }}>
            <Link href="/urunler" className="inline-block rounded-md bg-accent px-8 py-4 text-lg font-medium text-white transition-colors hover:bg-blue-700">
              Tüm Kataloğu İncele
            </Link>
          </motion.div>
        </motion.div>
      </motion.section>

      <motion.section
        id="features"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.1 }}
        variants={{
          hidden: { opacity: 0, y: 40 },
          visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
        }}
        className="relative z-10 bg-white py-24"
      >
        <div className="mx-auto max-w-7xl px-8">
          <motion.h2
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mx-auto mb-16 w-fit border-b-4 border-accent pb-2 text-center font-heading text-4xl text-primary md:text-5xl"
          >
            Neden Nexa3D?
          </motion.h2>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="flex flex-col items-center rounded-lg bg-background p-8 text-center"
              >
                <feature.icon className="mb-4 h-10 w-10 text-accent" />
                <h3 className="text-lg font-bold text-primary">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      <footer id="contact" className="relative z-10 bg-primary px-8 py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 md:flex-row md:justify-between">
          <p className="text-sm text-white/80">
            &copy; 2026 Nexa3D Baski. Tüm hakları saklıdır.
          </p>
          <div className="flex items-center gap-5">
            <Link
              href="https://www.instagram.com/nexa3dbaski/"
              target="_blank"
              className="text-white/70 transition-colors hover:text-accent"
            >
              <InstagramIcon className="h-7 w-7" />
            </Link>
            <Link
              href="mailto:info@nexa3dbaski.com"
              className="text-white/70 transition-colors hover:text-accent"
            >
              <Mail className="h-7 w-7" />
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}