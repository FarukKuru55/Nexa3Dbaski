// Gerçek büst fotoğrafı eklenene kadar gösterilen sade yer tutucu.
export default function BustPlaceholder({ className = "" }: { className?: string }) {
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-b from-secondary to-card ${className}`}
      aria-hidden="true"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(59,130,246,0.18),transparent_60%)]" />
      <svg viewBox="0 0 200 240" className="relative h-3/4 w-3/4 text-accent/70" fill="none">
        <defs>
          <linearGradient id="bustFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="currentColor" stopOpacity="0.35" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0.05" />
          </linearGradient>
        </defs>
        <path
          d="M100 24c-24 0-40 18-40 44 0 16 5 28 12 37-2 9-3 16-3 21-30 9-52 24-56 50h174c-4-26-26-41-56-50 0-5-1-12-3-21 7-9 12-21 12-37 0-26-16-44-40-44Z"
          fill="url(#bustFill)"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        {[60, 90, 120, 150, 180].map((y) => (
          <path key={y} d={`M${40 + (y - 60) * 0.1} ${y + 40}h${120 - (y - 60) * 0.2}`} stroke="currentColor" strokeOpacity="0.15" />
        ))}
        <rect x="48" y="210" width="104" height="14" rx="3" fill="currentColor" fillOpacity="0.2" stroke="currentColor" />
      </svg>
    </div>
  );
}
