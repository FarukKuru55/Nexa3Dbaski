"use client";

import { useState } from "react";
import Image from "next/image";

export default function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [idx, setIdx] = useState(0);
  return (
    <div className="flex flex-col gap-3 md:flex-row-reverse">
      <div className="layer-texture relative aspect-square w-full overflow-hidden rounded-[4px] bg-secondary md:aspect-[5/6]">
        <Image
          key={images[idx]}
          src={images[idx]}
          alt={`${name} - fotoğraf ${idx + 1}`}
          fill
          priority
          className="anim-fade object-cover"
          sizes="(max-width: 768px) 100vw, 55vw"
        />
      </div>
      {images.length > 1 && (
        <div className="flex gap-2 md:flex-col" role="group" aria-label="Ürün fotoğrafları">
          {images.map((src, i) => (
            <button
              key={src}
              onClick={() => setIdx(i)}
              aria-label={`Fotoğraf ${i + 1}`}
              aria-pressed={i === idx}
              className={`relative h-20 w-20 overflow-hidden rounded-[3px] border-2 transition-opacity ${
                i === idx ? "border-accent" : "border-transparent opacity-65 hover:opacity-100"
              }`}
            >
              <Image src={src} alt="" fill className="object-cover" sizes="80px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
