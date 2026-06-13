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
      className="py-24"
    >
      <div className="mx-auto max-w-7xl px-8">
        <motion.h2
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mx-auto mb-16 w-fit border-b-4 border-accent pb-2 text-center font-heading text-4xl text-foreground md:text-5xl"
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
              className="flex flex-col items-center rounded-lg border border-border bg-card p-8 text-center transition-shadow hover:shadow-[0_0_0_1px_var(--color-accent)]"
            >
              <feature.icon className="mb-4 h-10 w-10 text-accent" />
              <h3 className="text-lg font-bold text-foreground">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm text-muted">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.section>
  );
}