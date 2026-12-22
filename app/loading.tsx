export default function Loading() {
  return (
    <div className="relative flex min-h-[75vh] w-full flex-col items-center justify-center px-4 py-24">
      <style>{`
        @keyframes nexa-scan {
          0%, 100% { transform: translateX(-34px); }
          50% { transform: translateX(34px); }
        }
        @keyframes nexa-fill {
          0% { height: 10%; }
          80% { height: 100%; }
          100% { height: 10%; }
        }
        @keyframes nexa-bar {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(250%); }
        }
      `}</style>

      {/* Mini 3D Yazıcı Çerçevesi */}
      <div className="relative flex w-64 flex-col items-center overflow-hidden rounded-2xl border border-border bg-card/90 p-6 shadow-[0_0_50px_-12px_rgba(59,130,246,0.3)]">
        {/* Üst Durum Satırı */}
        <div className="mb-5 flex w-full items-center justify-between font-mono text-[10px] text-muted">
          <span className="flex items-center gap-1.5 text-foreground">
            <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />
            NEXA-3D
          </span>
          <span className="text-accent">220°C</span>
        </div>

        {/* Baskı Alanı */}
        <div className="relative flex h-28 w-full flex-col items-center justify-end overflow-hidden rounded-xl border border-white/5 bg-black/30 pb-3">
          {/* Arka Izgara */}
          <div
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(59,130,246,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(59,130,246,0.12) 1px, transparent 1px)",
              backgroundSize: "14px 14px",
            }}
          />

          {/* X Ekseni Rayı + Oynar Nozzle Kafası */}
          <div className="absolute left-0 right-0 top-4 flex items-center justify-center">
            <div className="absolute left-3 right-3 h-0.5 bg-white/10" />
            <div
              className="relative flex flex-col items-center"
              style={{ animation: "nexa-scan 1.1s ease-in-out infinite" }}
            >
              <div className="flex h-6 w-7 items-center justify-center rounded-md border border-accent/70 bg-card shadow-[0_0_14px_rgba(59,130,246,0.5)]">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              </div>
              <div className="h-0 w-0 border-l-4 border-r-4 border-t-[6px] border-l-transparent border-r-transparent border-t-amber-400" />
            </div>
          </div>

          {/* Katman Katman Dolup Boşalan 3D Obje */}
          <div className="relative h-14 w-20 overflow-hidden rounded-md border border-accent/30 bg-accent/5">
            <div
              className="absolute bottom-0 left-0 right-0 w-full"
              style={{
                animation: "nexa-fill 2.2s ease-in-out infinite",
                backgroundImage:
                  "repeating-linear-gradient(0deg, rgba(59,130,246,0.85) 0px, rgba(59,130,246,0.85) 2px, rgba(147,197,253,0.95) 2px, rgba(147,197,253,0.95) 4px)",
                boxShadow: "0 0 18px rgba(59,130,246,0.55)",
              }}
            />
          </div>

          {/* Baskı Tablası */}
          <div className="mt-1 h-0.5 w-32 rounded-full bg-accent/60 shadow-[0_0_10px_rgba(59,130,246,0.7)]" />
        </div>

        {/* Alt Metin & İlerleme Çubuğu */}
        <p className="mt-4 font-mono text-[11px] tracking-[0.2em] text-muted">
          KATMANLAR HAZIRLANIYOR...
        </p>
        <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-white/5">
          <div
            className="h-full w-2/5 rounded-full bg-accent shadow-[0_0_10px_#3b82f6]"
            style={{ animation: "nexa-bar 1.2s ease-in-out infinite" }}
          />
        </div>
      </div>
    </div>
  );
}