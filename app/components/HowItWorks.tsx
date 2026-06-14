"use client";

import { motion } from "framer-motion";
import { Lightbulb, Settings, Truck } from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
};

const steps = [
  {
    icon: Lightbulb,
    number: "01",
    title: "Tasarımını Gönder veya Fikrini Anlat",
    desc: "Hazır 3D modelini (STL/STEP) bizimle paylaşın veya aklınızdaki projeyi anlatın, biz modelleyelim.",
  },
  {
    icon: Settings,
    number: "02",
    title: "Malzeme Seçimi & Fiyatlandırma",
    desc: "Kullanım alanına (esneklik, ısı dayanımı) en uygun materyali belirleyip anında net fiyat sunalım.",
  },
  {
    icon: Truck,
    number: "03",
    title: "Üretim ve Hızlı Teslimat",
    desc: "Otonom yazıcılarımızda yüksek toleransla üretilen parçalarınızı kalite kontrolden geçirip adresinize gönderelim.",
  },
];

export default function HowItWorks() {
  return (
    <motion.section
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
      variants={{
        hidden: { opacity: 0, y: 40 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
      }}
      className="relative py-12 md:py-24"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute bottom-0 left-1/4 h-[400px] w-[600px] rounded-full bg-accent/3 blur-[150px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 md:px-8">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mb-10 text-center md:mb-16"
        >
          <motion.span
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="mb-3 inline-block rounded-full border border-accent/30 bg-accent/10 px-4 py-1 text-xs font-medium uppercase tracking-wider text-accent"
          >
            Süreç
          </motion.span>
          <motion.h2
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="font-heading text-3xl text-foreground md:text-5xl"
          >
            NASIL ÇALIŞIR?
          </motion.h2>
          <motion.p
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mx-auto mt-3 max-w-lg text-sm text-muted md:text-base"
          >
            Tasarımdan teslimata, 3 adımda ürününüz hazır.
          </motion.p>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-8">
          {steps.map((step, i) => (
            <motion.div
              key={step.number}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.5, delay: i * 0.15 }}
              className="group relative flex flex-col items-center rounded-2xl border border-border bg-card p-5 text-center transition-all duration-300 hover:border-accent/40 hover:shadow-[0_0_40px_-10px_rgba(59,130,246,0.2)] md:p-8"
            >
              <div className="pointer-events-none absolute -top-px left-1/2 h-[2px] w-0 bg-gradient-to-r from-transparent via-accent to-transparent transition-all duration-500 group-hover:w-full" />

              <div className="relative mb-4">
                <div className="absolute inset-0 rounded-full bg-accent/20 blur-xl transition-all duration-300 group-hover:bg-accent/30" />
                <div className="relative flex h-14 w-14 items-center justify-center rounded-full border border-accent/30 bg-accent/10 md:h-16 md:w-16">
                  <step.icon className="h-6 w-6 text-accent md:h-7 md:w-7" />
                </div>
                <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-accent text-xs font-bold text-white md:h-7 md:w-7 md:text-sm">
                  {step.number}
                </span>
              </div>

              <h3 className="mt-2 text-base font-bold text-foreground md:text-lg">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted md:text-base">
                {step.desc}
              </p>

              {i < steps.length - 1 && (
                <div className="pointer-events-none absolute -right-4 top-1/2 hidden -translate-y-1/2 text-accent/40 md:block">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </motion.section>
  );
}