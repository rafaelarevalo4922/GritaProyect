"use client";

type Props = {
  /** Short visible marker, e.g. "[1]" */
  mark: string;
  /** Full source text for title/tooltip and sr-only. */
  source: string;
};

/** Hover/title footnote for numbers (Epic 22.6 / R53). */
export function SourceFootnote({ mark, source }: Props) {
  return (
    <sup
      className="ml-0.5 cursor-help text-[0.65rem] font-semibold text-[var(--color-brand)]"
      title={source}
      aria-label={source}
      data-testid="source-footnote"
    >
      {mark}
    </sup>
  );
}
