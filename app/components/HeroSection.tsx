"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import products from "@/data/products.json";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
};

const subtitles = ["3D Baskı", "Özel Tasarım", "Otonom Üretim"];

export default function HeroSection() {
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
    <motion.section
      initial="hidden"
      animate="visible"
      variants={{
        hidden: { opacity: 0, y: 40 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
      }}
      className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-8 py-24 md:min-h-[75vh] md:grid-cols-2 md:gap-16"
    >
      <div className="flex flex-col items-center text-center md:items-start md:text-left">
        <motion.h1
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          transition={{ duration: 0.5 }}
          className="text-4xl font-bold leading-tight pb-2 font-heading md:text-7xl"
        >
          <span className="text-foreground">Fikirden Gerçeğe,</span>
          <br />
          <span className="bg-gradient-to-r from-blue-400 to-blue-600 bg-clip-text text-transparent">
            Milimetrik Hassasiyet.
          </span>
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
              className="max-w-xl text-lg text-muted"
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
              className="inline-block w-fit rounded-md bg-accent p-4 text-lg font-medium text-white transition-colors hover:bg-accent-dim"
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
  );
}