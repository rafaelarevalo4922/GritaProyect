"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import type { HistoricalShakingHit } from "@/lib/seismic/historical-shaking";

type Props = {
  city?: string;
  countryCode?: string;
  lat?: number;
  lng?: number;
};

/**
 * Epic 20.2 — strongest estimated historical shaking at / near the pin.
 * Display only; does not change the risk index.
 */
export function HistoricalShakingCard({
  city,
  countryCode,
  lat,
  lng,
}: Props) {
  const t = useTranslations("result.historicalShaking");
  const [hit, setHit] = useState<HistoricalShakingHit | null>(null);

  useEffect(() => {
    if (lat == null && lng == null && !city) return;
    const params = new URLSearchParams();
    if (lat != null && lng != null) {
      params.set("lat", String(lat));
      params.set("lng", String(lng));
    }
    if (city) params.set("city", city);
    if (countryCode) params.set("countryCode", countryCode);
    void fetch(`/api/shaking/history?${params}`)
      .then((r) => r.json())
      .then((json: { ok?: boolean; shaking?: HistoricalShakingHit | null }) => {
        if (json.ok && json.shaking) setHit(json.shaking);
      })
      .catch(() => setHit(null));
  }, [city, countryCode, lat, lng]);

  if (!hit) return null;

  return (
    <aside
      className="rounded-[var(--radius-md)] border border-[var(--color-concrete-300)] bg-[var(--color-paper-raised)] p-4"
      data-testid="historical-shaking"
    >
      <p className="text-sm font-semibold text-[var(--color-ink)]">
        {t("title")}
      </p>
      <p className="mt-2 text-base text-[var(--color-ink)]">
        {t("line", {
          mmi: hit.maxMmiLabel,
          year: hit.year,
          event: hit.eventName,
        })}
      </p>
      <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
        {t("estimate")} ·{" "}
        <a
          href={hit.url}
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          {t("usgsLink")}
        </a>
      </p>
    </aside>
  );
}
