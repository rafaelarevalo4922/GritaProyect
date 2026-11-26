"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { Level } from "@/domain/types";

type ScenarioPayload = {
  mmiLow: string;
  mmiHigh: string;
  mmiMid: string;
  description: string;
  homeLinkSentenceKey: Level;
  sourceUrl: string;
};

type Props = {
  lat?: number;
  lng?: number;
  level: Level;
  reasonCodes: string[];
  city?: string;
  countryCode?: string;
};

/**
 * Epic 22.4 / R51 — scenario intensity effects, not a forecast / collapse probability.
 */
export function ScenarioImpactSection({
  lat,
  lng,
  level,
  reasonCodes,
  city,
  countryCode,
}: Props) {
  const t = useTranslations("result.scenarioImpact");
  const locale = useLocale();
  const [scenario, setScenario] = useState<ScenarioPayload | null>(null);

  const reasonsKey = reasonCodes.slice(0, 5).join(",");

  useEffect(() => {
    if (lat == null || lng == null) return;
    const params = new URLSearchParams({
      lat: String(lat),
      lng: String(lng),
      level,
      locale: locale.startsWith("en") ? "en" : "es",
      reasons: reasonsKey,
    });
    if (city) params.set("city", city);
    if (countryCode) params.set("countryCode", countryCode);
    void fetch(`/api/zone/scenario?${params}`)
      .then((r) => r.json())
      .then((json: { ok?: boolean; scenario?: ScenarioPayload | null }) => {
        if (json.ok && json.scenario) setScenario(json.scenario);
      })
      .catch(() => setScenario(null));
  }, [lat, lng, level, reasonsKey, city, countryCode, locale]);


  if (lat == null || lng == null || !scenario) return null;

  return (
    <section
      className="space-y-2 rounded-[var(--radius-md)] border border-[var(--color-concrete-300)] bg-[var(--color-paper)] p-4"
      data-testid="scenario-impact"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-[family-name:var(--font-heading)] text-base font-semibold">
          {t("title")}
        </h3>
        <span className="text-xs font-semibold uppercase tracking-wide text-[var(--color-ink-muted)]">
          {t("label")}
        </span>
      </div>
      <p className="text-sm text-[var(--color-ink)]">
        {t("intensityRange", {
          low: scenario.mmiLow,
          high: scenario.mmiHigh,
        })}
      </p>
      <p className="text-sm text-[var(--color-ink)]">{scenario.description}</p>
      <p className="text-sm text-[var(--color-ink)]">
        {t(`homeLink.${scenario.homeLinkSentenceKey}`)}
      </p>
      <p className="text-xs text-[var(--color-ink-muted)]">
        {t("source")}{" "}
        <a
          href={scenario.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          {t("usgsMmi")}
        </a>
      </p>
    </section>
  );
}
