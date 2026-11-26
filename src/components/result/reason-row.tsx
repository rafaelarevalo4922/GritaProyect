type ReasonRowProps = {
  title: string;
  contribution: number;
  maxContribution: number;
  showBar?: boolean;
  /** When set, shown instead of the numeric contribution (e.g. red alerts). */
  badge?: string;
  emphasis?: "default" | "red";
};

export function ReasonRow({
  title,
  contribution,
  maxContribution,
  showBar = true,
  badge,
  emphasis = "default",
}: ReasonRowProps) {
  const pct =
    maxContribution <= 0
      ? 0
      : Math.min(100, Math.round((contribution / maxContribution) * 100));

  const isRed = emphasis === "red";

  return (
    <div
      className={[
        "rounded-[var(--radius-md)] border p-3 shadow-[var(--shadow-1)]",
        isRed
          ? "border-[var(--color-level-red-line)] bg-[var(--color-level-red-bg)]"
          : "border-[var(--color-line)] bg-[var(--color-paper-raised)]",
      ].join(" ")}
    >
      <div className="flex items-start justify-between gap-3">
        <p
          className={[
            "text-sm font-medium",
            isRed ? "text-[var(--color-level-red)]" : "text-[var(--color-ink)]",
          ].join(" ")}
        >
          {title}
        </p>
        {badge ? (
          <span className="shrink-0 rounded-[var(--radius-sm)] bg-[var(--color-paper-raised)] px-2 py-0.5 text-xs font-semibold text-[var(--color-level-red)]">
            {badge}
          </span>
        ) : (
          <span className="tabular-nums text-xs text-[var(--color-ink-muted)]">
            {contribution}
          </span>
        )}
      </div>
      {showBar && !badge ? (
        <div
          className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--color-paper-sunken)]"
          aria-hidden
        >
          <div
            className="h-full rounded-full bg-[var(--color-brand)] transition-[width] duration-[var(--duration-med)] ease-[var(--ease-out)]"
            style={{ width: `${pct}%` }}
          />
        </div>
      ) : null}
    </div>
  );
}
