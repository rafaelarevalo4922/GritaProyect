type ProgressStepsProps = {
  current: number;
  total: number;
  label: string;
  estimateLabel?: string;
};

/** Segmented progress (5 bars) with animated fill on the active segment. */
export function ProgressSteps({
  current,
  total,
  label,
  estimateLabel,
}: ProgressStepsProps) {
  const safeTotal = Math.max(1, total);
  const safeCurrent = Math.min(Math.max(0, current), safeTotal);

  return (
    <div className="w-full">
      <div className="mb-2 flex items-baseline justify-between gap-3 text-sm text-[var(--color-ink-muted)]">
        <span>
          {label}:{" "}
          <span className="tabular-nums">
            {safeCurrent}/{safeTotal}
          </span>
        </span>
        {estimateLabel ? <span>{estimateLabel}</span> : null}
      </div>
      <div
        className="flex gap-1.5"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={safeTotal}
        aria-valuenow={safeCurrent}
        aria-label={label}
      >
        {Array.from({ length: safeTotal }, (_, i) => {
          const filled = i < safeCurrent;
          return (
            <span
              key={i}
              className={[
                "h-1.5 flex-1 rounded-full transition-[background-color,transform] duration-[var(--duration-med)] ease-[var(--ease-out)]",
                filled
                  ? "bg-[var(--color-brand)]"
                  : "bg-[var(--color-concrete-100)]",
              ].join(" ")}
              aria-hidden
            />
          );
        })}
      </div>
    </div>
  );
}
