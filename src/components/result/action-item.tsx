type ActionItemProps = {
  urgencyLabel: string;
  title: string;
  because: string;
  /** First / middle / last in the Now → Month → Plan timeline. */
  position?: "first" | "middle" | "last" | "only";
};

export function ActionItem({
  urgencyLabel,
  title,
  because,
  position = "only",
}: ActionItemProps) {
  const showLineAbove = position === "middle" || position === "last";
  const showLineBelow = position === "first" || position === "middle";

  return (
    <div className="relative flex gap-3">
      <div className="flex w-4 shrink-0 flex-col items-center" aria-hidden>
        {showLineAbove ? (
          <span className="w-px flex-1 bg-[var(--color-line)]" />
        ) : (
          <span className="flex-1" />
        )}
        <span className="my-0.5 h-2.5 w-2.5 rounded-full border-2 border-[var(--color-brand)] bg-[var(--color-paper-raised)]" />
        {showLineBelow ? (
          <span className="w-px flex-1 bg-[var(--color-line)]" />
        ) : (
          <span className="flex-1" />
        )}
      </div>
      <div className="min-w-0 flex-1 pb-4 last:pb-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-brand)]">
          {urgencyLabel}
        </p>
        <p className="mt-1 font-[family-name:var(--font-heading)] font-semibold text-[var(--color-ink)]">
          {title}
        </p>
        <p className="mt-1 text-sm text-[var(--color-ink-muted)]">{because}</p>
      </div>
    </div>
  );
}
