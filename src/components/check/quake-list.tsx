export type QuakeListItem = {
  mag: number;
  place: string;
  date: string;
  distanceKm: number;
};

type QuakeListProps = {
  title: string;
  empty: string;
  /** ICU-safe formatter, e.g. (mag) => t("quakes.mag", { mag }) */
  formatMag: (mag: number) => string;
  events: QuakeListItem[];
  limit?: number;
};

export function QuakeList({
  title,
  empty,
  formatMag,
  events,
  limit = 3,
}: QuakeListProps) {
  const shown = events.slice(0, limit);

  return (
    <div className="rounded-[var(--radius-md)] border border-[var(--color-concrete-300)] bg-[var(--color-paper-raised)] p-3">
      <h3 className="text-sm font-semibold text-[var(--color-ink)]">{title}</h3>
      {shown.length === 0 ? (
        <p className="mt-2 text-sm text-[var(--color-ink-muted)]">{empty}</p>
      ) : (
        <ul className="mt-2 space-y-2">
          {shown.map((e) => (
            <li
              key={`${e.date}-${e.place}-${e.mag}`}
              className="text-sm text-[var(--color-ink)]"
            >
              <span className="font-semibold tabular-nums">
                {formatMag(e.mag)}
              </span>
              {" · "}
              {e.place}
              <span className="block text-xs text-[var(--color-ink-muted)]">
                {e.date} · {e.distanceKm} km
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
