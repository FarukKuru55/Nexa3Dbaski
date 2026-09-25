import { Hexagon } from "lucide-react";

export default function UrunlerLoading() {
  return (
    <section className="flex min-h-[70vh] flex-col items-center justify-center px-4">
      {/* 3D Yazıcı Simülasyon Alanı */}
      <div className="relative flex flex-col items-center justify-center">
        
        {/* Dış Çember (Nozül Yörüngesi 1) */}
        <div className="absolute h-32 w-32 animate-[spin_3s_linear_infinite] rounded-full border-b-2 border-t-2 border-accent/20" />
        
        {/* İç Çember (Nozül Yörüngesi 2 - Ters Yönde) */}
        <div className="absolute h-24 w-24 animate-[spin_2s_linear_infinite_reverse] rounded-full border-l-2 border-r-2 border-accent/60" />

        {/* Merkez Obje (İzometrik 3D Küp Yanılsaması) */}
        <div className="flex h-16 w-16 items-center justify-center text-accent animate-pulse">
          <Hexagon className="h-12 w-12" strokeWidth={1.5} />
        </div>
        
        {/* Zemin Işıması (Isıtıcı Tabla) */}
        <div className="absolute -bottom-6 h-2 w-20 animate-pulse rounded-[100%] bg-accent/40 blur-md" />
      </div>

      {/* Yükleme Metinleri */}
      <div className="mt-14 flex flex-col items-center gap-3">
        <h2 className="font-heading text-xl tracking-[0.2em] text-foreground sm:text-2xl">
          ATÖLYE HAZIRLANIYOR
        </h2>
        
        <p className="flex items-center gap-2 font-mono text-xs text-muted sm:text-sm">
          <span>Katmanlar dilimleniyor</span>
          <span className="flex gap-0.5">
            <span className="animate-bounce delay-75">.</span>
            <span className="animate-bounce delay-150">.</span>
            <span className="animate-bounce delay-300">.</span>
          </span>
          <span className="ml-2 rounded bg-accent/10 px-2 py-0.5 font-bold text-accent animate-pulse">
            G-CODE
          </span>
        </p>

        {/* İlerleme Çubuğu (Filament Katmanı) */}
        <div className="mt-4 flex h-1 w-48 overflow-hidden rounded-full bg-secondary sm:w-64">
          <div className="h-full w-2/3 animate-[pulse_1s_ease-in-out_infinite] rounded-full bg-accent" />
        </div>
      </div>
    </section>
  );
}