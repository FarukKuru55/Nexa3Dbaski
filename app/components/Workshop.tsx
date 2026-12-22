import Link from "next/link";

const steps = [
  { title: "Seçin", text: "Mağazadan bir ürün seçin ya da istediğiniz kişiye özel işi bize anlatın." },
  { title: "Basalım", text: "Ürünü atölyemizde basar, göndermeden önce gözle kontrol ederiz." },
  { title: "Teslim alın", text: "Samsun içi 24 saatte, diğer şehirlere kargoyla ulaştırırız." },
];

export default function Workshop() {
  return (
    <section id="atolye" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 md:px-8 md:py-24">
      <div className="grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <h2 className="text-4xl md:text-6xl">Atölyeden kapınıza</h2>
          <p className="mt-6 max-w-md font-serif text-xl leading-relaxed text-foreground/80">
            Her parça tek tek basılır. Kendi 3D modeliniz (STL ya da STEP) varsa onu da basarız,
            yoksa fikrinizi anlatın, birlikte tasarlayalım.
          </p>
          <Link
            href="/iletisim"
            className="mt-8 inline-flex items-center rounded-full border border-line px-7 py-3.5 text-base font-medium transition-colors hover:border-accent hover:text-accent"
          >
            Özel baskı için teklif iste
          </Link>
        </div>

        <ol className="md:col-span-7">
          {steps.map((s, i) => (
            <li key={s.title} className="grid grid-cols-[3rem_1fr] gap-4 border-t border-border py-7 first:border-t-0 first:pt-0 md:grid-cols-[4rem_1fr]">
              <span className="text-3xl font-medium tabular-nums text-accent md:text-4xl">{i + 1}</span>
              <div>
                <h3 className="text-2xl md:text-3xl">{s.title}</h3>
                <p className="mt-2 max-w-md text-[17px] text-muted">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
