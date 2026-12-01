"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { AppShell } from "@/components/layout/app-shell";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { MapLegend } from "@/components/map/map-legend";
import { MapLayerControls } from "@/components/map/map-layer-controls";
import { CitySwitcher } from "@/components/map/city-switcher";
import { loadLocationDraft } from "@/lib/check/draft-store";
import {
  DEFAULT_MAP_LAYER_PREFS,
  loadMapLayerPrefs,
  saveMapLayerPrefs,
  type MapLayerPrefs,
} from "@/lib/map/layer-prefs";
import { CITY_HAZARD_LEVEL } from "@/lib/map/demo-cells";
import type { MapCell, MapCity } from "@/lib/map/types";
import type { Level, Typology } from "@/domain/types";
import { Link } from "@/i18n/navigation";

const VulnerabilityMap = dynamic(
  () =>
    import("@/components/map/vulnerability-map").then(
      (m) => m.VulnerabilityMap,
    ),
  { ssr: false, loading: () => <div className="h-[60vh] bg-[var(--color-concrete-100)]" /> },
);

const LEVEL_FILTERS: Array<Level | "all"> = ["all", "yellow", "red"];
const TYPOLOGY_FILTERS: Typology[] = [
  "adobe",
  "unreinforced_masonry",
  "confined_masonry",
  "rc_frame_infill",
  "light_frame",
];

type ApiResponse = {
  ok: boolean;
  city: string;
  cities: MapCity[];
  cells: MapCell[];
  isDemo?: boolean;
  hazardGeo?: string;
  hazardLevel?: number | null;
};

export function MapView() {
  const t = useTranslations("map");
  const tTypo = useTranslations("check.home.questions.typology.options");
  const tResult = useTranslations("result.level");
  const tErrors = useTranslations("errors");

  const [cities, setCities] = useState<MapCity[]>([]);
  const [cityId, setCityId] = useState("all");
  const [level, setLevel] = useState<Level | "all">("all");
  const [typology, setTypology] = useState<Typology | "all">("all");
  const [cells, setCells] = useState<MapCell[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [selected, setSelected] = useState<MapCell | null>(null);
  const [homePin, setHomePin] = useState<{ lat: number; lng: number } | null>(
    null,
  );
  const [isDemo, setIsDemo] = useState(false);
  const [hazardUrl, setHazardUrl] = useState<string | null>(null);
  const [apiHazardLevel, setApiHazardLevel] = useState<number | null>(null);
  const [layerPrefs, setLayerPrefs] = useState<MapLayerPrefs>(
    DEFAULT_MAP_LAYER_PREFS,
  );
  const [smoothView, setSmoothView] = useState(false);

  useEffect(() => {
    setLayerPrefs(loadMapLayerPrefs(DEFAULT_MAP_LAYER_PREFS));
    const draft = loadLocationDraft();
    if (draft?.lat != null && draft?.lng != null) {
      setHomePin({ lat: draft.lat, lng: draft.lng });
    }
  }, []);

  const updateLayers = useCallback((next: MapLayerPrefs) => {
    setLayerPrefs(next);
    saveMapLayerPrefs(next);
  }, []);

  const selectCity = useCallback((id: string) => {
    setCityId(id);
    setSelected(null);
    setLayerPrefs((prev) => {
      const next = {
        ...prev,
        // Keep homes samples on; always show seismicity/hazard wash.
        showHomes: true,
        showHazard: true,
      };
      saveMapLayerPrefs(next);
      return next;
    });
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    const params = new URLSearchParams({ city: cityId });
    if (level !== "all") params.set("level", level);
    if (typology !== "all") params.set("typology", typology);
    try {
      const res = await fetch(`/api/map/cells?${params.toString()}`);
      const data = (await res.json()) as ApiResponse;
      if (data.ok) {
        setCities(data.cities);
        setCells(data.cells);
        setIsDemo(Boolean(data.isDemo));
        setHazardUrl(data.hazardGeo ?? null);
        setApiHazardLevel(
          data.hazardLevel ?? CITY_HAZARD_LEVEL[cityId] ?? null,
        );
      } else {
        setLoadError(true);
        setCells([]);
      }
    } catch {
      setLoadError(true);
      setCells([]);
    } finally {
      setLoading(false);
    }
  }, [cityId, level, typology]);

  useEffect(() => {
    void load();
  }, [load]);

  const city = cities.find((c) => c.id === cityId) ?? {
    id: cityId,
    name: cityId,
    countryCode: "",
    center: { lat: -12.05, lng: -77.04 },
    zoom: 12,
  };

  const topCells = useMemo(
    () =>
      [...cells]
        .sort((a, b) => b.elevatedShare - a.elevatedShare)
        .slice(0, 5),
    [cells],
  );

  const hazardLevelForCity =
    apiHazardLevel ?? CITY_HAZARD_LEVEL[city.id] ?? null;

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-[var(--content-max)] overflow-x-hidden px-0 sm:px-0">
        <div className="mb-3 space-y-3 px-4 pt-2">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-[var(--color-ink)]">
                {t("title")}
              </h1>
              <p className="text-sm text-[var(--color-ink-muted)]">
                {t("subtitle")}
              </p>
            </div>
          </div>
          <CitySwitcher
            cities={
              cities.length
                ? cities
                : [
                    {
                      id: "all",
                      name: "World view (LatAm samples)",
                      countryCode: "WORLD",
                      center: { lat: 5, lng: -40 },
                      zoom: 2,
                    },
                  ]
            }
            value={cityId}
            onChange={selectCity}
          />
          <p className="text-xs text-[var(--color-ink-muted)]">{t("multiCityHint")}</p>
          <p
            className="rounded-[var(--radius-md)] border border-[var(--color-concrete-300)] bg-[var(--color-paper-raised)] px-3 py-2 text-xs text-[var(--color-ink-muted)]"
            role="note"
          >
            {t("coverageNote")}
          </p>
        </div>

        <div className="mb-2 flex flex-wrap items-center gap-2 px-4 pb-1">
          <MapLayerControls prefs={layerPrefs} onChange={updateLayers} />
          <button
            type="button"
            className={`min-h-[2.5rem] rounded-[var(--radius-md)] border px-3 text-sm ${
              smoothView
                ? "border-[var(--color-brand)] bg-[var(--color-brand)] text-[var(--color-brand-contrast)]"
                : "border-[var(--color-concrete-300)] bg-[var(--color-paper-raised)]"
            }`}
            onClick={() => setSmoothView((v) => !v)}
            aria-pressed={smoothView}
          >
            {t("smoothView")}
          </button>
        </div>

        <div className="mb-2 flex gap-2 overflow-x-auto px-4 pb-1">
          {LEVEL_FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              className={`min-h-[2.5rem] shrink-0 rounded-[var(--radius-md)] border px-3 text-sm ${
                level === f
                  ? "border-[var(--color-brand)] bg-[var(--color-brand)] text-[var(--color-brand-contrast)]"
                  : "border-[var(--color-concrete-300)] bg-[var(--color-paper-raised)]"
              }`}
              onClick={() => setLevel(f)}
            >
              {f === "all" ? t("filters.allLevels") : tResult(`${f}.word`)}
            </button>
          ))}
        </div>
        <div className="mb-3 flex gap-2 overflow-x-auto px-4 pb-1">
          <button
            type="button"
            className={`min-h-[2.5rem] shrink-0 rounded-[var(--radius-md)] border px-3 text-sm ${
              typology === "all"
                ? "border-[var(--color-brand)] bg-[var(--color-brand)] text-[var(--color-brand-contrast)]"
                : "border-[var(--color-concrete-300)] bg-[var(--color-paper-raised)]"
            }`}
            onClick={() => setTypology("all")}
          >
            {t("filters.allTypologies")}
          </button>
          {TYPOLOGY_FILTERS.map((ty) => (
            <button
              key={ty}
              type="button"
              className={`min-h-[2.5rem] shrink-0 rounded-[var(--radius-md)] border px-3 text-sm ${
                typology === ty
                  ? "border-[var(--color-brand)] bg-[var(--color-brand)] text-[var(--color-brand-contrast)]"
                  : "border-[var(--color-concrete-300)] bg-[var(--color-paper-raised)]"
              }`}
              onClick={() => setTypology(ty)}
            >
              {tTypo(`${ty}.title`)}
            </button>
          ))}
        </div>

        <VulnerabilityMap
          cells={cells}
          center={city.center}
          zoom={city.zoom}
          attribution={t("attribution")}
          homePin={homePin}
          selectedId={selected?.gridCellId ?? null}
          onSelect={setSelected}
          showVulnerability={layerPrefs.showHomes}
          showHazard={layerPrefs.showHazard}
          hazardUrl={hazardUrl}
          smoothView={smoothView}
          fitToCells={cityId !== "all"}
        />

        <MapLegend
          showVulnerability={layerPrefs.showHomes}
          showHazard={layerPrefs.showHazard}
          isDemo={isDemo}
          hazardSource={t("hazardSource")}
          hazardUnverified
        />

        <section className="mt-6 px-4 pb-8" aria-labelledby="top-cells-heading">
          <h2
            id="top-cells-heading"
            className="mb-2 font-[family-name:var(--font-heading)] text-lg font-semibold"
          >
            {t("topCells")}
          </h2>
          {loading ? (
            <p className="text-sm text-[var(--color-ink-muted)]">{t("loading")}</p>
          ) : loadError ? (
            <EmptyState
              title={tErrors("mapLoadFailed")}
              showMascot={false}
              action={
                <Button type="button" variant="secondary" onClick={() => void load()}>
                  {tErrors("retry")}
                </Button>
              }
            />
          ) : topCells.length === 0 ? (
            <EmptyState title={t("empty")} showMascot={false} />
          ) : (
            <ol className="space-y-2">
              {topCells.map((cell, idx) => (
                <li key={cell.gridCellId}>
                  <button
                    type="button"
                    className="flex w-full min-h-[var(--touch-min)] items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--color-concrete-300)] bg-[var(--color-paper-raised)] px-3 text-left"
                    onClick={() => setSelected(cell)}
                  >
                    <span>
                      <span className="font-medium">
                        {t("cellRank", { rank: idx + 1 })}
                      </span>
                      <span className="ml-2 text-sm text-[var(--color-ink-muted)]">
                        {t("homes", { count: cell.totalCount })}
                      </span>
                    </span>
                    <span className="tabular-nums text-sm">
                      {Math.round(cell.elevatedShare * 100)}%
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      <BottomSheet
        open={Boolean(selected)}
        title={t("cellDetail")}
        onClose={() => setSelected(null)}
        closeLabel={t("close")}
      >
        {selected ? (
          <div className="space-y-3 text-sm">
            <p>{t("homes", { count: selected.totalCount })}</p>
            <ul className="space-y-1">
              <li>
                {tResult("green.word")}: {selected.greenCount}
              </li>
              <li>
                {tResult("yellow.word")}: {selected.yellowCount}
              </li>
              <li>
                {tResult("red.word")}: {selected.redCount}
              </li>
            </ul>
            <div>
              <p className="mb-1 font-medium">{t("topTypologies")}</p>
              <ul className="list-disc pl-5">
                {selected.topTypologies.map((ty) => (
                  <li key={ty.typology}>
                    {tTypo(`${ty.typology}.title`)} — {ty.count}
                  </li>
                ))}
              </ul>
            </div>
            {hazardLevelForCity != null ? (
              <p>{t("cellHazard", { level: hazardLevelForCity })}</p>
            ) : null}
            <Link
              href={`/check/location?lat=${selected.centerLat}&lng=${selected.centerLng}`}
              className="inline-block font-semibold text-[var(--color-brand)] underline-offset-4 hover:underline"
            >
              {t("zoneHistoryLink")}
            </Link>
            <p className="text-[var(--color-ink-muted)]">{t("privacyNote")}</p>
          </div>
        ) : null}
      </BottomSheet>
    </AppShell>
  );
}
