"use client";

import { useTranslations } from "next-intl";
import type { DiagnosisConfidence } from "@/domain/types";

type Props = {
  confidence: DiagnosisConfidence;
  /** Compact chip for the level hero panel. */
  compact?: boolean;
};

export function ConfidenceChip({ confidence, compact = false }: Props) {
  const t = useTranslations("result.confidence");

  if (compact) {
    return (
      <span
        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-line)] bg-[var(--color-paper-raised)]/90 px-3 py-1 text-xs font-semibold text-[var(--color-ink)] shadow-[var(--shadow-1)]"
        data-band={confidence.band}
        data-testid="confidence-band"
        title={t("title")}
      >
        {t("title")}: {t(`band.${confidence.band}`)}
        <span className="tabular-nums font-normal text-[var(--color-ink-muted)]">
          ({Math.round(confidence.score * 100)}%)
        </span>
      </span>
    );
  }

  return (
    <section
      className="surface-raised p-4"
      aria-label={t("title")}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold text-[var(--color-ink)]">
          {t("title")}
        </h2>
        <p
          className="text-sm font-bold"
          data-band={confidence.band}
          data-testid="confidence-band"
        >
          {t(`band.${confidence.band}`)}
          <span className="ml-2 tabular-nums font-normal text-[var(--color-ink-muted)]">
            ({Math.round(confidence.score * 100)}%)
          </span>
        </p>
      </div>
      {confidence.tips.length > 0 ? (
        <div className="mt-3 space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-ink-muted)]">
            {t("improve")}
          </p>
          <ul className="list-disc space-y-1 pl-5 text-sm text-[var(--color-ink)]">
            {confidence.tips.map((tip) => (
              <li key={tip}>{t(`tips.${tip}`)}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
