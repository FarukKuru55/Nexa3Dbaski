export default function Loading() {
  return (
    <div className="flex flex-col gap-16 px-8 pt-32 pb-20">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-10 md:flex-row md:justify-between">
        <div className="flex flex-col gap-4">
          <div className="h-5 w-32 animate-pulse rounded-full bg-card" />
          <div className="h-16 w-96 animate-pulse rounded bg-card" />
          <div className="h-16 w-96 animate-pulse rounded bg-card" />
          <div className="h-6 w-72 animate-pulse rounded bg-card" />
          <div className="mt-4 flex gap-4">
            <div className="h-14 w-48 animate-pulse rounded-lg bg-card" />
            <div className="h-14 w-36 animate-pulse rounded-lg bg-card" />
          </div>
        </div>
        <div className="h-80 w-80 animate-pulse rounded-2xl bg-card" />
      </div>

      <div className="mx-auto w-full max-w-7xl">
        <div className="mb-10 flex flex-col items-center gap-3">
          <div className="h-5 w-24 animate-pulse rounded-full bg-card" />
          <div className="h-10 w-72 animate-pulse rounded bg-card" />
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex flex-col overflow-hidden rounded-xl border border-border bg-card">
              <div className="aspect-square w-full animate-pulse bg-secondary" />
              <div className="flex flex-col gap-2 p-5">
                <div className="h-4 w-16 animate-pulse rounded-full bg-secondary" />
                <div className="h-5 w-40 animate-pulse rounded bg-secondary" />
                <div className="h-5 w-16 animate-pulse rounded bg-secondary" />
                <div className="mt-auto h-10 w-full animate-pulse rounded-lg bg-secondary" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}