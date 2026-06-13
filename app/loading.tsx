export default function Loading() {
  return (
    <div className="flex flex-col gap-16 px-8 pt-32 pb-20">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-10 md:flex-row md:justify-between">
        <div className="flex flex-col gap-4">
          <div className="h-16 w-96 animate-pulse rounded bg-card" />
          <div className="h-6 w-72 animate-pulse rounded bg-card" />
          <div className="mt-4 h-12 w-48 animate-pulse rounded bg-card" />
        </div>
        <div className="h-80 w-80 animate-pulse rounded-lg bg-card" />
      </div>

      <div className="mx-auto w-full max-w-7xl">
        <div className="mb-10 h-10 w-72 animate-pulse rounded bg-card" />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex flex-col overflow-hidden rounded-lg border border-border bg-card">
              <div className="aspect-square w-full animate-pulse bg-secondary" />
              <div className="flex flex-col gap-2 p-5">
                <div className="h-4 w-24 animate-pulse rounded bg-secondary" />
                <div className="h-5 w-40 animate-pulse rounded bg-secondary" />
                <div className="h-5 w-16 animate-pulse rounded bg-secondary" />
                <div className="mt-4 h-10 w-full animate-pulse rounded bg-secondary" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}