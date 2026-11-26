"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import type { HazardSource } from "@/domain/types";
import type {
  RecurrenceBandResult,
  RoundedProbability,
  ZoneRecurrence,
} from "@/domain/seismic/recurrence";

type Props = {
  lat?: number;
  lng?: number;
  hazardSource?: HazardSource;
};

function formatP(
  p: RoundedProbability | null | undefined,
  t: ReturnType<typeof useTranslations<"result.recurrence">>,
): string {
  if (!p) return "—";
  if (p.kind === "less_than") return t("lessThan", { n: p.threshold });
  return t("percent", { n: p.value });
}

function BandCopy({
  band,
  labelMag,
  t,
}: {
  band: RecurrenceBandResult;
  labelMag: string;
  t: ReturnType<typeof useTranslations<"result.recurrence">>;
}) {
  if (band.tooShort || band.meanRecurrenceYears == null) {
    return (
      <p className="text-sm text-[var(--color-ink)]">
        {t("tooShort", { mag: labelMag })}
      </p>
    );
  }

  const n = Math.round(band.meanRecurrenceYears);
  const p10 = formatP(band.pAtLeastOne[10], t);
  const p50 = formatP(band.pAtLeastOne[50], t);

  return (
    <div className="space-y-2 text-sm text-[var(--color-ink)]">
      <p>
        {t("sentence", {
          mag: labelMag,
          years: n,
          p10,
        })}
      </p>
      <p>{t("p50", { p50 })}</p>
      <p className="text-xs text-[var(--color-ink-muted)]">{t("disclaimer")}</p>
    </div>
  );
}

/**
 * Epic 22.2 / R50 — long-term Poisson statistics, not a forecast.
 * Does not change the risk index.
 */
export function RecurrenceSection({ lat, lng, hazardSource }: Props) {
  const t = useTranslations("result.recurrence");
  const tConf = useTranslations("result.confidence");
  const [data, setData] = useState<ZoneRecurrence | null>(null);

  useEffect(() => {
    if (lat == null || lng == null) return;
    const params = new URLSearchParams({
      lat: String(lat),
      lng: String(lng),
      hazardSource: hazardSource ?? "city_table",
    });
    void fetch(`/api/zone/recurrence?${params}`)
      .then((r) => r.json())
      .then((json: { ok?: boolean; recurrence?: ZoneRecurrence }) => {
        if (json.ok && json.recurrence) setData(json.recurrence);
      })
      .catch(() => setData(null));
  }, [lat, lng, hazardSource]);

  if (lat == null || lng == null || !data) return null;

  return (
    <section className="space-y-3" data-testid="recurrence">
      <h3 className="font-[family-name:var(--font-heading)] text-base font-semibold">
        {t("title")}
      </h3>
      <p className="text-xs text-[var(--color-ink-muted)]">
        {t("radius", { km: data.radiusKm })}
      </p>
      <div className="space-y-4 rounded-[var(--radius-md)] border border-[var(--color-concrete-300)] bg-[var(--color-paper)] p-3">
        <BandCopy band={data.bands.m6} labelMag="6" t={t} />
        <BandCopy band={data.bands.m7} labelMag="7" t={t} />
      </div>
      {data.crossCheck.discrepancy ? (
        <p
          className="rounded-[var(--radius-md)] bg-[var(--color-level-amber-bg)] px-3 py-2 text-sm text-[var(--color-level-amber)]"
          role="status"
          data-testid="recurrence-crosscheck"
        >
          {tConf("tips.verify_hazard_vs_recurrence")}
        </p>
      ) : null}
      <p className="text-xs text-[var(--color-ink-muted)]">{t("source")}</p>
    </section>
  );
}
