export default function UrunlerLoading() {
  return (
    <section className="px-8 pt-32 pb-20">
      <div className="mb-4 h-12 w-72 animate-pulse rounded bg-card mx-auto" />
      <div className="h-6 w-96 animate-pulse rounded bg-card mx-auto" />
      <div className="mx-auto mt-12 grid max-w-7xl grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex flex-col overflow-hidden rounded-lg border border-border bg-card">
            <div className="aspect-square w-full animate-pulse bg-secondary" />
            <div className="flex flex-col gap-2 p-5">
              <div className="h-4 w-16 animate-pulse rounded bg-secondary" />
              <div className="h-5 w-40 animate-pulse rounded bg-secondary" />
              <div className="h-5 w-16 animate-pulse rounded bg-secondary" />
              <div className="mt-4 h-10 w-full animate-pulse rounded bg-secondary" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}