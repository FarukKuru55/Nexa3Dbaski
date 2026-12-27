import { Plus } from "lucide-react";

export default function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <section className="mt-16 grid gap-6 md:mt-24 md:grid-cols-12 md:gap-10">
      <h2 className="section-title md:col-span-4">Sık sorulanlar</h2>
      <div className="glass divide-y divide-border overflow-hidden md:col-span-8">
        {items.map((f) => (
          <details key={f.q} className="group">
            <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-5 px-4 py-3.5 text-base font-medium transition-colors hover:bg-foreground/[0.03] sm:px-6 sm:text-[17px] [&::-webkit-details-marker]:hidden">
              <span>{f.q}</span>
              <Plus
                aria-hidden="true"
                className="h-5 w-5 shrink-0 text-steel transition-transform duration-150 group-open:rotate-45"
              />
            </summary>
            <p className="max-w-2xl px-4 pb-5 text-[15px] leading-relaxed text-foreground/75 sm:px-6">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
