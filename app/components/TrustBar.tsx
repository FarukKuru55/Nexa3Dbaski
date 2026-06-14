import { Clock, ShieldCheck, Truck } from "lucide-react";

const trustItems = [
  {
    icon: Clock,
    title: "Samsun İçi 24 Saatte Teslimat",
  },
  {
    icon: ShieldCheck,
    title: "Endüstriyel Kalite Güvencesi",
  },
  {
    icon: Truck,
    title: "Hızlı ve Güvenli Kargo",
  },
];

export default function TrustBar() {
  return (
    <div className="relative z-10 border-t border-border bg-secondary/60">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-4 py-4 sm:flex-row sm:justify-between sm:gap-4 md:px-8 md:py-5">
        {trustItems.map((item) => (
          <div key={item.title} className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent/10">
              <item.icon className="h-5 w-5 text-accent" />
            </div>
            <span className="text-sm font-medium text-foreground">
              {item.title}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}