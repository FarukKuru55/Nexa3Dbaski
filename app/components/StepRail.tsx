import { Check } from "lucide-react";

/** Büst ve tablo tasarlayıcılarının ortak adım göstergesi. */
export default function StepRail({
  steps,
  current,
  onSelect,
  label,
}: {
  steps: { label: string; done?: boolean }[];
  current: number;
  onSelect: (index: number) => void;
  label: string;
}) {
  return (
    <ol className="grid grid-cols-3 gap-1.5 sm:gap-2" aria-label={label}>
      {steps.map((s, i) => {
        const active = i === current;
        return (
          <li key={s.label}>
            <button
              type="button"
              onClick={() => onSelect(i)}
              aria-current={active ? "step" : undefined}
              className={`choice flex min-h-[48px] w-full flex-col items-center justify-center gap-1 px-1 py-1.5 text-center text-[13px] leading-tight sm:flex-row sm:justify-start sm:gap-2.5 sm:text-left sm:px-3 sm:text-sm ${
                active ? "text-foreground" : "text-foreground/70 hover:text-foreground"
              }`}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold tabular-nums ${
                  active
                    ? "border-accent bg-accent text-accent-ink"
                    : s.done
                      ? "border-sand text-sand"
                      : "border-line"
                }`}
              >
                {s.done && !active ? <Check className="h-3.5 w-3.5" /> : i + 1}
              </span>
              <span className="font-medium">{s.label}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
