import Link from "next/link";

export default function NotFound() {
  return (
    <div className="relative flex min-h-[70vh] flex-col items-center justify-center gap-6 px-8 text-center">
      <div className="pointer-events-none absolute inset-0 h-[500px] w-[500px] rounded-full bg-accent/5 blur-[150px]" />
      <div className="relative z-10 flex flex-col items-center gap-6">
        <h1 className="font-heading text-[9rem] leading-none text-accent md:text-[14rem]">
          404
        </h1>
        <p className="text-xl text-muted">
          Aradığınız sayfa bulunamadı.
        </p>
        <p className="max-w-md text-sm text-muted">
          Bu sayfa taşınmış, silinmiş veya hiç var olmamış olabilir.
        </p>
        <Link
          href="/"
          className="mt-2 inline-flex items-center gap-2 rounded-lg bg-accent px-8 py-4 text-lg font-medium text-accent-ink transition-all hover:bg-accent-dim hover:shadow-[0_0_20px_-5px_rgba(110,168,255,0.4)]"
        >
          Ana Sayfaya Dön
        </Link>
      </div>
    </div>
  );
}