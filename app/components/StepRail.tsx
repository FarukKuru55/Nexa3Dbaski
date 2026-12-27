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
              className={`choice flex min-h-[48px] w-full items-center gap-1.5 px-1.5 text-[13px] sm:gap-2.5 sm:px-3 sm:text-sm ${
                active ? "text-foreground" : "text-foreground/70 hover:text-foreground"
              }`}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold tabular-nums ${
                  active
                    ? "border-accent bg-accent text-accent-ink"
                    : s.done
                      ? "border-steel text-steel"
                      : "border-line"
                }`}
              >
                {s.done && !active ? <Check className="h-3.5 w-3.5" /> : i + 1}
              </span>
              <span className="truncate font-medium">{s.label}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
