"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { elevatedFill, hazardFill } from "@/lib/map/scale";
import { gridCellId } from "@/lib/geo/grid";
import type { MapCell } from "@/lib/map/types";
import { MapLegend } from "@/components/map/map-legend";

const VulnerabilityMap = dynamic(
  () =>
    import("@/components/map/vulnerability-map").then(
      (m) => m.VulnerabilityMap,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-[36vh] min-h-[200px] bg-[var(--color-concrete-100)]" />
    ),
  },
);

type Props = {
  lat?: number;
  lng?: number;
  hazardLevel: 1 | 2 | 3 | 4;
  city?: string;
  countryCode?: string;
};

/**
 * Result embed: shows the marked neighborhood cell color + hazard wash,
 * so the user sees where they pinned and what zone color that area is.
 */
export function LocationZoneMap({
  lat,
  lng,
  hazardLevel,
  city,
  countryCode,
}: Props) {
  const t = useTranslations("result.locationMap");
  const tMap = useTranslations("map");
  const [cells, setCells] = useState<MapCell[]>([]);
  const [hazardUrl, setHazardUrl] = useState<string | null>(null);
  const [isDemo, setIsDemo] = useState(false);

  const cityId = useMemo(() => {
    const name = (city ?? "").toLowerCase();
    if (name.includes("cochabamba")) return "cochabamba";
    if (name.includes("arequipa")) return "arequipa";
    if (name.includes("trujillo")) return "trujillo";
    if (name.includes("cusco") || name.includes("cuzco")) return "cusco";
    if (name.includes("la paz")) return "la_paz";
    if (name.includes("santa cruz")) return "santa_cruz";
    if (name.includes("quito")) return "quito";
    if (name.includes("guayaquil")) return "guayaquil";
    if (name.includes("santiago")) return "santiago";
    if (name.includes("bogot")) return "bogota";
    if (name.includes("medell")) return "medellin";
    if (name.includes("mexico") || name.includes("méxico") || name.includes("cdmx"))
      return "mexico_city";
    const cc = (countryCode ?? "").toUpperCase();
    if (cc === "BO") return "cochabamba";
    if (cc === "EC") return "quito";
    if (cc === "CL") return "santiago";
    if (cc === "CO") return "bogota";
    if (cc === "MX") return "mexico_city";
    return "lima";
  }, [city, countryCode]);

  useEffect(() => {
    void fetch(`/api/map/cells?city=${cityId}`)
      .then((r) => r.json())
      .then(
        (data: {
          ok: boolean;
          cells: MapCell[];
          isDemo?: boolean;
          hazardGeo?: string;
        }) => {
          if (!data.ok) return;
          setCells(data.cells);
          setIsDemo(Boolean(data.isDemo));
          setHazardUrl(data.hazardGeo ?? null);
        },
      )
      .catch(() => undefined);
  }, [cityId]);

  if (lat == null || lng == null) return null;

  const pinCellId = gridCellId(lat, lng);
  const matched = cells.find((c) => c.gridCellId === pinCellId);
  const cellColor = matched
    ? elevatedFill(matched.elevatedShare)
    : elevatedFill(0.35);
  const zoneColor = hazardFill(hazardLevel);

  return (
    <section className="space-y-3" data-testid="location-zone-map">
      <h3 className="font-[family-name:var(--font-heading)] text-base font-semibold">
        {t("title")}
      </h3>
      <p className="text-sm text-[var(--color-ink-muted)]">{t("body")}</p>
      <div className="flex flex-wrap gap-3 text-sm">
        <span className="inline-flex items-center gap-2">
          <span
            className="inline-block h-4 w-6 border border-[var(--color-concrete-300)]"
            style={{ background: cellColor }}
            aria-hidden
          />
          {t("cellColor")}
        </span>
        <span className="inline-flex items-center gap-2">
          <span
            className="inline-block h-4 w-6 border border-[var(--color-concrete-300)]"
            style={{ background: zoneColor, opacity: 0.55 }}
            aria-hidden
          />
          {t("hazardColor", { level: hazardLevel })}
        </span>
      </div>
      <VulnerabilityMap
        cells={cells}
        center={{ lat, lng }}
        zoom={12}
        attribution={tMap("attribution")}
        homePin={{ lat, lng }}
        selectedId={matched?.gridCellId ?? null}
        onSelect={() => undefined}
        showVulnerability
        showHazard
        hazardUrl={hazardUrl}
        fitToCells={false}
        compact
      />
      <MapLegend
        showVulnerability
        showHazard
        isDemo={isDemo}
        hazardSource={tMap("hazardSource")}
      />
      <p className="text-xs text-[var(--color-ink-muted)]">{t("privacy")}</p>
    </section>
  );
}
