"use client";

import { useTranslations } from "next-intl";
import { ELEVATED_SCALE, HAZARD_SCALE } from "@/lib/map/scale";

type Props = {
  showVulnerability: boolean;
  showHazard: boolean;
  showOutlook?: boolean;
  isDemo: boolean;
  hazardSource?: string;
  hazardUnverified?: boolean;
};

export function MapLegend({
  showVulnerability,
  showHazard,
  showOutlook = false,
  isDemo,
  hazardSource,
  hazardUnverified = false,
}: Props) {
  const t = useTranslations("map");

  if (!showVulnerability && !showHazard && !showOutlook && !isDemo) {
    return null;
  }

  return (
    <div
      className="mt-3 space-y-2 px-4 text-xs text-[var(--color-ink-muted)]"
      data-testid="map-legend"
    >
      <div className="flex flex-wrap items-center gap-2">
        {isDemo && showVulnerability ? (
          <span
            className="rounded-[var(--radius-sm)] bg-[var(--color-level-amber-bg)] px-2 py-0.5 font-semibold text-[var(--color-level-amber)]"
            data-testid="sample-data-badge"
          >
            {t("sampleData")}
          </span>
        ) : null}
      </div>

      {showVulnerability ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium text-[var(--color-ink)]">
            {t("legendVulnerability")}
          </span>
          {ELEVATED_SCALE.map((step, i) => (
            <span key={step.labelKey} className="inline-flex items-center gap-1">
              <span
                className="inline-block h-3 w-5 border border-[var(--color-concrete-300)]"
                style={{ background: step.fill }}
                aria-hidden
              />
              {t(`scale.step${i + 1}`)}
            </span>
          ))}
        </div>
      ) : null}

      {showHazard ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium text-[var(--color-ink)]">
            {t("legendHazard")}
          </span>
          {HAZARD_SCALE.map((step) => (
            <span key={step.level} className="inline-flex items-center gap-1">
              <span
                className="inline-block h-3 w-5 border border-[var(--color-concrete-300)]"
                style={{ background: step.fill }}
                aria-hidden
              />
              {t("hazardLevel", { level: step.level })}
            </span>
          ))}
          {hazardSource ? (
            <span className="w-full text-[10px]">{hazardSource}</span>
          ) : null}
          {hazardUnverified ? (
            <span className="w-full text-[10px] font-semibold uppercase tracking-wide">
              {t("hazardUnverified")}
            </span>
          ) : null}
        </div>
      ) : null}

      {showOutlook ? (
        <div
          className="flex flex-wrap items-center gap-2"
          data-testid="legend-outlook"
        >
          <span className="font-medium text-[var(--color-ink)]">
            {t("legendOutlook")}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="relative inline-block h-4 w-4"
              aria-hidden
            >
              <span className="absolute inset-0 rounded-full border border-[#c8553d] opacity-50" />
              <span className="absolute inset-[30%] rounded-full bg-[#c8553d]" />
            </span>
            <span>{t("legendOutlookPulse")}</span>
          </span>
        </div>
      ) : null}
    </div>
  );
}
