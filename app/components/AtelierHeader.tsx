import Image from "next/image";

/**
 * /ozel-bust ve /ozel-tablo'nun ortak üst başlığı. Bilerek kısadır: tasarlayıcı ilk ekranda görünür.
 * Telefonda fotoğraf başlığın yanında küçük durur, geniş ekranda stüdyo çerçevesine oturur.
 */
export default function AtelierHeader({
  title,
  lead,
  facts,
  image,
}: {
  title: string;
  lead: string;
  facts: { label: string; value: string }[];
  image?: { src: string; alt: string; caption: string; mobilePosition: string; widePosition: string };
}) {
  return (
    <header className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-3 lg:grid-cols-12 lg:gap-x-12">
      <div className="self-center lg:col-span-7">
        <h1 className="page-title max-w-[15ch] lg:max-w-[22ch]">{title}</h1>
        <p className="mt-5 hidden max-w-[56ch] text-base leading-relaxed text-foreground/80 md:block">
          {lead}
        </p>
        <Facts facts={facts} className="mt-5 hidden md:flex" />
      </div>

      {image && (
        <figure className="glass relative w-24 overflow-hidden rounded-xl bg-stage sm:w-40 lg:col-span-5 lg:w-auto lg:rounded-2xl">
          <div className="relative aspect-[4/5] sm:aspect-square lg:aspect-auto lg:h-full lg:min-h-[14.5rem]">
            <Image
              src={image.src}
              alt={image.alt}
              fill
              preload
              sizes="(max-width: 639px) 192px, (max-width: 1023px) 285px, 520px"
              className={`object-cover ${image.mobilePosition} ${image.widePosition}`}
            />
          </div>
          <figcaption className="absolute bottom-3 left-3 hidden rounded-md bg-card/90 px-2.5 py-1 text-[13px] font-medium lg:block">
            {image.caption}
          </figcaption>
        </figure>
      )}

      <p className="col-span-2 text-sm leading-relaxed text-foreground/80 md:hidden">{lead}</p>
      <Facts facts={facts} className="col-span-2 flex md:hidden" />
    </header>
  );
}

function Facts({ facts, className }: { facts: { label: string; value: string }[]; className: string }) {
  return (
    <dl className={`flex-wrap gap-x-6 gap-y-1.5 text-sm tabular-nums md:gap-x-8 ${className}`}>
      {facts.map((f) => (
        <div key={f.label} className="flex items-baseline gap-1.5 md:block">
          <dt className="text-foreground/60 md:text-[13px]">{f.label}</dt>
          <dd className="font-semibold text-foreground md:text-lg md:tracking-[-0.02em]">{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}
