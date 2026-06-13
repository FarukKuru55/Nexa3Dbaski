import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-6 px-8 text-center">
      <h1 className="font-heading text-9xl text-accent">404</h1>
      <p className="text-xl text-muted">
        Aradığınız sayfa bulunamadı.
      </p>
      <Link
        href="/"
        className="rounded-md bg-accent px-8 py-4 text-lg font-medium text-white transition-colors hover:bg-accent-dim"
      >
        Ana Sayfaya Dön
      </Link>
    </div>
  );
}