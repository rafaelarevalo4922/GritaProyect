type HazardBadgeProps = {
  level: 1 | 2 | 3 | 4;
  label: string;
  word: string;
  attribution: string;
  attributionLabel: string;
};

export function HazardBadge({
  level,
  label,
  word,
  attribution,
  attributionLabel,
}: HazardBadgeProps) {
  const tone =
    level >= 4
      ? "var(--color-level-red)"
      : level === 3
        ? "var(--color-level-amber)"
        : "var(--color-level-green)";

  return (
    <div className="rounded-[var(--radius-md)] border border-[var(--color-concrete-300)] bg-[var(--color-paper-raised)] p-3">
      <p className="text-sm text-[var(--color-ink-muted)]">{label}</p>
      <p className="mt-1 flex items-center gap-2 text-lg font-semibold" style={{ color: tone }}>
        <span aria-hidden>{level >= 3 ? "▲" : "●"}</span>
        <span>
          {word} ({level}/4)
        </span>
      </p>
      <p className="mt-2 text-xs text-[var(--color-ink-muted)]">
        {attributionLabel}: {attribution}
      </p>
    </div>
  );
}
