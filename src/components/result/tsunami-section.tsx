"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import type { TsunamiSection } from "@/lib/seismic/tsunami";

type Props = {
  lat?: number;
  lng?: number;
  countryCode?: string;
};

/**
 * Epic 22.3 / R49 — coastal homes only; NOAA NCEI records (not USGS tsunami flag).
 */
export function TsunamiSectionView({ lat, lng, countryCode }: Props) {
  const t = useTranslations("result.tsunami");
  const [data, setData] = useState<TsunamiSection | null>(null);

  useEffect(() => {
    if (lat == null || lng == null) return;
    const params = new URLSearchParams({
      lat: String(lat),
      lng: String(lng),
      countryCode: countryCode ?? "PE",
    });
    void fetch(`/api/zone/tsunami?${params}`)
      .then((r) => r.json())
      .then((json: { ok?: boolean; tsunami?: TsunamiSection | null }) => {
        if (json.ok && json.tsunami) setData(json.tsunami);
        else setData(null);
      })
      .catch(() => setData(null));
  }, [lat, lng, countryCode]);

  if (!data) return null;

  return (
    <section
      className="space-y-3 rounded-[var(--radius-md)] border border-[var(--color-concrete-300)] bg-[var(--color-paper)] p-4"
      data-testid="tsunami-section"
    >
      <h3 className="font-[family-name:var(--font-heading)] text-base font-semibold">
        {t("title")}
      </h3>
      <p className="text-sm text-[var(--color-ink-muted)]">
        {t("coastalNote", {
          km: data.distanceToCoastKm,
          limit: data.coastalKm,
        })}
      </p>
      <ul className="space-y-3">
        {data.events.map((e) => (
          <li key={e.id} className="text-sm text-[var(--color-ink)]">
            <p className="font-medium">
              {e.date} — {e.sourceEarthquake}
            </p>
            <p className="mt-1">{t("reported", { text: e.effectsReported })}</p>
            <a
              href={e.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs underline"
            >
              {t("nceiLink")}
            </a>
          </li>
        ))}
      </ul>
      <p className="text-sm">{t("prep")}</p>
      <a
        href={data.preparednessUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-block text-sm font-semibold text-[var(--color-brand)] underline-offset-4 hover:underline"
      >
        {t("evacLink")}
      </a>
      <p className="text-xs text-[var(--color-ink-muted)]">
        {t("source", {
          name: data.source.name,
          doi: data.source.doi,
          builtAt: data.source.builtAt.slice(0, 10),
        })}{" "}
        {t("notUsgsFlag")}
      </p>
    </section>
  );
}
