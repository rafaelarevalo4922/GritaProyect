"use client";

import { useTranslations } from "next-intl";
import type { MapLayerPrefs } from "@/lib/map/layer-prefs";
import { cleanViewPrefs } from "@/lib/map/layer-prefs";

type Props = {
  prefs: MapLayerPrefs;
  onChange: (next: MapLayerPrefs) => void;
  className?: string;
};

function toggleClass(active: boolean): string {
  return active
    ? "border-[var(--color-brand)] bg-[var(--color-brand)] text-[var(--color-brand-contrast)]"
    : "border-[var(--color-concrete-300)] bg-[var(--color-paper-raised)] text-[var(--color-ink)]";
}

/**
 * Compact layer toggles: Clean · Hazard · Homes · Statistical outlook.
 */
export function MapLayerControls({ prefs, onChange, className = "" }: Props) {
  const t = useTranslations("map");
  const isClean =
    !prefs.showHomes && !prefs.showHazard && !prefs.showOutlook;

  return (
    <div
      className={`flex flex-wrap gap-2 ${className}`}
      role="group"
      aria-label={t("layersGroup")}
      data-testid="map-layer-controls"
    >
      <button
        type="button"
        className={`min-h-[2.25rem] rounded-[var(--radius-md)] border px-2.5 text-[length:var(--text-caption)] sm:min-h-[2.5rem] sm:px-3 sm:text-sm ${toggleClass(isClean)}`}
        aria-pressed={isClean}
        onClick={() => onChange(cleanViewPrefs())}
      >
        {t("cleanView")}
      </button>
      <button
        type="button"
        className={`min-h-[2.25rem] rounded-[var(--radius-md)] border px-2.5 text-[length:var(--text-caption)] sm:min-h-[2.5rem] sm:px-3 sm:text-sm ${toggleClass(prefs.showHazard)}`}
        aria-pressed={prefs.showHazard}
        data-testid="toggle-hazard"
        onClick={() =>
          onChange({ ...prefs, showHazard: !prefs.showHazard })
        }
      >
        {t("layerHazard")}
      </button>
      <button
        type="button"
        className={`min-h-[2.25rem] rounded-[var(--radius-md)] border px-2.5 text-[length:var(--text-caption)] sm:min-h-[2.5rem] sm:px-3 sm:text-sm ${toggleClass(prefs.showHomes)}`}
        aria-pressed={prefs.showHomes}
        data-testid="toggle-homes"
        onClick={() => onChange({ ...prefs, showHomes: !prefs.showHomes })}
      >
        {t("layerHomes")}
      </button>
      <button
        type="button"
        className={`min-h-[2.25rem] rounded-[var(--radius-md)] border px-2.5 text-[length:var(--text-caption)] sm:min-h-[2.5rem] sm:px-3 sm:text-sm ${toggleClass(prefs.showOutlook)}`}
        aria-pressed={prefs.showOutlook}
        data-testid="toggle-outlook"
        onClick={() =>
          onChange({ ...prefs, showOutlook: !prefs.showOutlook })
        }
      >
        {t("layerOutlook")}
      </button>
    </div>
  );
}
