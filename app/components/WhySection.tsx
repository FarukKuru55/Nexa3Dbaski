"use client";

import { motion } from "framer-motion";
import { Crosshair, Gem, Zap } from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
};

const features = [
  {
    icon: Crosshair,
    title: "Boyutsal Doğruluk & Tolerans",
    desc: "Mekanik parçalardan estetik modellere kadar tüm üretim süreçlerinde yüksek katman hassasiyeti sağlıyoruz. Parçalarınız montaj hatlarında sıfır hata ile çalışacak boyutsal doğruluğa sahiptir.",
    stat: "0.1mm",
  },
  {
    icon: Gem,
    title: "Fonksiyonel Materyal Portföyü",
    desc: "Sadece görsel prototipler değil; kullanım amacına göre yüksek mukavemetli, esnek veya sıcaklığa dayanıklı mühendislik filamentleri işliyoruz. Projenize en uygun endüstriyel malzemeyi seçiyoruz.",
    stat: "12+",
  },
  {
    icon: Zap,
    title: "Esnek ve Ölçeklenebilir Üretim",
    desc: "Tek bir özel tasarım talebinden, düşük ve orta ölçekli seri üretim hatlarına kadar kalıp maliyeti olmadan üretim yapıyoruz. Projelerinizi geleneksel yöntemlere kıyasla günler öncesinden teslim ediyoruz.",
    stat: "48sa",
  },
];

export default function WhySection() {
  return (
    <motion.section
      id="features"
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
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[700px] rounded-full bg-accent/3 blur-[150px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 md:px-8">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mb-16 text-center"
        >
          <motion.span
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="mb-3 inline-block rounded-full border border-accent/30 bg-accent/10 px-4 py-1 text-xs font-medium uppercase tracking-wider text-accent"
          >
            Neden Biz?
          </motion.span>
          <motion.h2
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="font-heading text-4xl text-foreground md:text-5xl"
          >
            Neden Nexa3D?
          </motion.h2>
        </motion.div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="group relative flex flex-col items-center rounded-2xl border border-border bg-card p-5 text-center transition-all duration-300 hover:border-accent/40 hover:shadow-[0_0_40px_-10px_rgba(59,130,246,0.2)] md:p-8"
            >
              <div className="relative mb-5">
                <div className="absolute inset-0 rounded-full bg-accent/20 blur-xl transition-all duration-300 group-hover:bg-accent/30" />
                <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-accent/30 bg-accent/10">
                  <feature.icon className="h-7 w-7 text-accent" />
                </div>
              </div>
              <p className="mb-1 font-heading text-3xl text-accent">{feature.stat}</p>
              <h3 className="mt-2 text-lg font-bold text-foreground">
                {feature.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.section>
  );
}