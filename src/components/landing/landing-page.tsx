"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { CrackLine } from "@/components/brand/crack-line";
import { Mascot } from "@/components/brand/mascot";
import { Button } from "@/components/ui/button";
import { AppHeader } from "@/components/layout/app-header";
import { LandingDashboard } from "@/components/landing/landing-dashboard";
import { HeroBuilding } from "@/components/landing/hero-building";
import { MapLayerControls } from "@/components/map/map-layer-controls";
import { MapLegend } from "@/components/map/map-legend";
import { CitySwitcher } from "@/components/map/city-switcher";
import { Link } from "@/i18n/navigation";
import {
  DEFAULT_MAP_LAYER_PREFS,
  loadMapLayerPrefs,
  saveMapLayerPrefs,
  type MapLayerPrefs,
} from "@/lib/map/layer-prefs";
import { listSeismicHotspots } from "@/lib/map/seismic-outlook";
import type { MapCell, MapCity } from "@/lib/map/types";

const VulnerabilityMap = dynamic(
  () =>
    import("@/components/map/vulnerability-map").then(
      (m) => m.VulnerabilityMap,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-[40vh] min-h-[220px] bg-[var(--color-concrete-100)]" />
    ),
  },
);

export function LandingPage() {
  const t = useTranslations("landing");
  const tMap = useTranslations("map");
  const tCommon = useTranslations("common");
  const [cells, setCells] = useState<MapCell[]>([]);
  const [cities, setCities] = useState<MapCity[]>([
    {
      id: "lima",
      name: "Lima",
      countryCode: "PE",
      center: { lat: -12.05, lng: -77.04 },
      zoom: 12,
    },
  ]);
  const [cityId, setCityId] = useState("lima");
  const [city, setCity] = useState<MapCity | null>({
    id: "lima",
    name: "Lima",
    countryCode: "PE",
    center: { lat: -12.05, lng: -77.04 },
    zoom: 12,
  });
  const [isDemo, setIsDemo] = useState(true);
  const [hazardUrl, setHazardUrl] = useState<string | null>(
    "/geo/hazard-latam.geojson",
  );
  const [layerPrefs, setLayerPrefs] = useState<MapLayerPrefs>(
    DEFAULT_MAP_LAYER_PREFS,
  );

  useEffect(() => {
    setLayerPrefs(loadMapLayerPrefs(DEFAULT_MAP_LAYER_PREFS));
  }, []);

  const updateLayers = useCallback((next: MapLayerPrefs) => {
    setLayerPrefs(next);
    saveMapLayerPrefs(next);
  }, []);

  const outlookHotspots = useMemo(() => listSeismicHotspots(24), []);

  const selectCity = useCallback(
    (id: string) => {
      setCityId(id);
      // Exploring a city must show homes cells — hazard alone can look empty
      // when the previous prefs had Homes off.
      setLayerPrefs((prev) => {
        const next = {
          ...prev,
          showHomes: true,
          showHazard: id === "all" ? prev.showHazard : true,
          showOutlook: prev.showOutlook || id === "all",
        };
        saveMapLayerPrefs(next);
        return next;
      });
    },
    [],
  );

  useEffect(() => {
    void fetch(`/api/map/cells?city=${cityId}`)
      .then((r) => r.json())
      .then(
        (data: {
          ok: boolean;
          cells: MapCell[];
          cities: MapCity[];
          isDemo?: boolean;
          hazardGeo?: string;
        }) => {
          if (!data.ok) return;
          setCells(data.cells);
          setIsDemo(Boolean(data.isDemo));
          setHazardUrl(data.hazardGeo ?? null);
          setCities(data.cities);
          setCity(
            data.cities.find((c) => c.id === cityId) ??
              data.cities.find((c) => c.id === "all") ??
              null,
          );
        },
      )
      .catch(() => undefined);
  }, [cityId]);


  return (
    <div className="relative overflow-x-hidden bg-[var(--color-paper)] text-[var(--color-ink)]">
      <AppHeader darkZoneId="landing-dark" initialTone="dark" />

      {/* Dark band: hero + dashboard — sticky header stays night-toned while this is on screen */}
      <div id="landing-dark" className="relative bg-[var(--color-hero-night)] text-[var(--color-paper)]">
        <section className="relative isolate min-h-[100svh] overflow-hidden">
          <HeroBuilding />
          <div className="relative z-[1] mx-auto flex min-h-[100svh] max-w-[var(--content-max)] flex-col justify-end px-4 pb-12 pt-[calc(var(--header-h)+2.5rem)] sm:pb-16 sm:pt-[calc(var(--header-h)+3.5rem)] md:px-8 md:pb-20">
            <p className="mb-2 font-[family-name:var(--font-heading)] text-[length:var(--text-caption)] uppercase tracking-[0.18em] text-[var(--color-paper)]/70 sm:mb-3 sm:tracking-[0.2em]">
              {tCommon("brand")}
            </p>
            <h1 className="max-w-[16ch] font-[family-name:var(--font-heading)] text-[length:var(--text-display)] font-bold leading-[var(--leading-tight)] tracking-tight sm:max-w-[18ch]">
              {t("headline")}
            </h1>
            <p className="mt-3 max-w-[34ch] text-[length:var(--text-body)] text-[var(--color-paper)]/85 sm:mt-4 sm:max-w-[38ch] sm:text-[length:var(--text-body-lg)]">
              {t("sub")}
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5 sm:mt-8 sm:gap-3">
              <Link href="/check/location">
                <Button type="button" className="min-w-[9rem] sm:min-w-[10rem]">
                  {tCommon("actions.startCheck")}
                </Button>
              </Link>
              <Link href="/demo">
                <Button
                  type="button"
                  variant="secondary"
                  className="min-w-[9rem] border-[var(--color-paper)]/30 bg-transparent text-[var(--color-paper)] hover:bg-[var(--color-paper)]/10 sm:min-w-[10rem]"
                >
                  {tCommon("actions.seeDemo")}
                </Button>
              </Link>
              <Link href="/home">
                <Button
                  type="button"
                  variant="tertiary"
                  className="min-w-[9rem] text-[var(--color-paper)] hover:bg-white/10 sm:min-w-[10rem]"
                >
                  {t("ctaDashboard")}
                </Button>
              </Link>
            </div>
            <div className="pointer-events-none absolute bottom-[18%] right-[8%] z-[2] sm:bottom-[22%] sm:right-[14%] md:right-[18%]">
              <div className="relative">
                <div
                  className="absolute -inset-3 rounded-full bg-[var(--color-paper)]/10 blur-md"
                  aria-hidden
                />
                <Mascot
                  className="relative h-24 w-24 text-[var(--color-paper)] sm:h-28 sm:w-28 md:h-32 md:w-32"
                  title={t("easterEgg")}
                />
              </div>
            </div>
            <CrackLine
              className="mt-10 max-w-xs text-[var(--color-paper)]/40"
              once
              label={t("loadingLine")}
            />
          </div>
        </section>

        <LandingDashboard />
      </div>

      {/* Mild “cracked wall + clean sheet” frame — softer than a full photo wall */}
      <div className="grieta-content-wall relative z-[2] px-3 py-3 sm:px-6 sm:py-6 md:px-10 md:py-8 lg:px-14 lg:py-10">
        <div
          className="grieta-content-sheet mx-auto max-w-[min(72rem,100%)] overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-line)] bg-[var(--color-paper)] shadow-[var(--shadow-2)] sm:rounded-[var(--radius-xl)]"
          data-testid="landing-content-sheet"
        >
          <section className="mx-auto max-w-[var(--content-max)] px-4 py-10 sm:py-14 md:px-8 md:py-16">
            <h2 className="font-[family-name:var(--font-heading)] text-[length:var(--text-title)] font-bold leading-[var(--leading-tight)]">
              {t("how.title")}
            </h2>
            <p className="mt-2 max-w-[40ch] text-[length:var(--text-body)] text-[var(--color-ink-muted)]">
              {t("how.sub")}
            </p>
            <ol className="mt-8 grid gap-6 sm:mt-10 sm:gap-8 md:grid-cols-3">
              {(["1", "2", "3"] as const).map((n) => (
                <li key={n} className="border-t border-[var(--color-concrete-300)] pt-4">
                  <p className="text-[length:var(--text-caption)] font-semibold text-[var(--color-brand)]">
                    {t(`how.step${n}.label`)}
                  </p>
                  <p className="mt-2 font-[family-name:var(--font-heading)] text-[length:var(--text-body-lg)] font-semibold">
                    {t(`how.step${n}.title`)}
                  </p>
                  <p className="mt-2 text-[length:var(--text-body)] text-[var(--color-ink-muted)]">
                    {t(`how.step${n}.body`)}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          <section className="border-y border-[var(--color-concrete-300)] bg-[var(--color-paper-raised)]">
            <div className="mx-auto grid max-w-[var(--content-max)] gap-8 px-4 py-10 sm:gap-10 sm:py-14 md:grid-cols-2 md:px-8 md:py-16">
              <div>
                <h2 className="font-[family-name:var(--font-heading)] text-[length:var(--text-title)] font-bold leading-[var(--leading-tight)]">
                  {t("means.title")}
                </h2>
                <p className="mt-3 text-[length:var(--text-body)] text-[var(--color-ink-muted)]">{t("means.body")}</p>
              </div>
              <div>
                <h2 className="font-[family-name:var(--font-heading)] text-[length:var(--text-title)] font-bold leading-[var(--leading-tight)]">
                  {t("means.notTitle")}
                </h2>
                <p className="mt-3 text-[length:var(--text-body)] text-[var(--color-ink-muted)]">
                  {t("means.notBody")}
                </p>
              </div>
            </div>
          </section>

          <section className="mx-auto max-w-[var(--content-max)] px-4 py-10 sm:py-14 md:px-8 md:py-16">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3 sm:mb-6 sm:gap-4">
              <div>
                <h2 className="font-[family-name:var(--font-heading)] text-[length:var(--text-title)] font-bold leading-[var(--leading-tight)]">
                  {t("mapTeaser.title")}
                </h2>
                <p className="mt-2 max-w-[42ch] text-[length:var(--text-body)] text-[var(--color-ink-muted)]">
                  {t("mapTeaser.sub")}
                </p>
              </div>
              <Link href="/map" className="text-[length:var(--text-body)] font-semibold text-[var(--color-brand)] underline-offset-4 hover:underline">
                {t("mapTeaser.cta")}
              </Link>
            </div>
            <div className="mb-3 space-y-2.5 sm:space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
                <MapLayerControls prefs={layerPrefs} onChange={updateLayers} />
              </div>
              <CitySwitcher
                cities={cities}
                value={cityId}
                onChange={selectCity}
                testId="landing-city-switcher"
              />
              <p className="text-[length:var(--text-caption)] text-[var(--color-ink-muted)]">
                {t("mapTeaser.multiCityHint")}
              </p>
            </div>
            {city ? (
              <div>
                {layerPrefs.showOutlook ? (
                  <p
                    className="mb-3 rounded-[var(--radius-md)] border border-[var(--color-concrete-300)] bg-[var(--color-paper-raised)] px-3 py-2 text-xs text-[var(--color-ink-muted)]"
                    role="note"
                    data-testid="outlook-note"
                  >
                    {tMap("outlookNote")}
                  </p>
                ) : null}
                <VulnerabilityMap
                  cells={cells}
                  center={city.center}
                  zoom={city.zoom}
                  attribution={t("mapTeaser.attribution")}
                  selectedId={null}
                  onSelect={() => undefined}
                  showVulnerability={layerPrefs.showHomes}
                  showHazard={layerPrefs.showHazard}
                  hazardUrl={hazardUrl}
                  showOutlook={layerPrefs.showOutlook}
                  outlookHotspots={outlookHotspots}
                  outlookSubtitle={(h) =>
                    tMap("outlookTooltip", {
                      count: h.eventCount,
                      level: h.hazardLevel,
                    })
                  }
                  fitToCells
                />
                <MapLegend
                  showVulnerability={layerPrefs.showHomes}
                  showHazard={layerPrefs.showHazard}
                  showOutlook={layerPrefs.showOutlook}
                  isDemo={isDemo}
                  hazardSource={tMap("hazardSource")}
                  hazardUnverified
                />
              </div>
            ) : null}
          </section>

          <section className="border-t border-[var(--color-concrete-300)] bg-[var(--color-concrete-100)]/70">
            <div className="mx-auto max-w-[var(--content-max)] px-4 py-10 sm:py-14 md:px-8 md:py-16">
              <h2 className="font-[family-name:var(--font-heading)] text-[length:var(--text-title)] font-bold leading-[var(--leading-tight)]">
                {t("biz.title")}
              </h2>
              <p className="mt-2 max-w-[44ch] text-[length:var(--text-body)] text-[var(--color-ink-muted)]">
                {t("biz.sub")}
              </p>
              <p className="mt-2 max-w-[52ch] text-[length:var(--text-caption)] text-[var(--color-ink-muted)]">
                {t("biz.note")}
              </p>
              <ul className="mt-8 grid gap-6 sm:mt-10 sm:gap-8 md:grid-cols-3">
                {(["engineers", "finance", "cities"] as const).map((key) => (
                  <li key={key}>
                    <h3 className="font-[family-name:var(--font-heading)] text-[length:var(--text-body-lg)] font-semibold">
                      {t(`biz.${key}.title`)}
                    </h3>
                    <p className="mt-2 text-[length:var(--text-caption)] text-[var(--color-ink-muted)] sm:text-[length:var(--text-body)]">
                      {t(`biz.${key}.body`)}
                    </p>
                    <p className="mt-3 text-[length:var(--text-caption)] font-medium text-[var(--color-ink-muted)]">
                      {t(`biz.${key}.price`)}
                    </p>
                  </li>
                ))}
              </ul>
              <p className="mt-8 text-[length:var(--text-caption)] sm:text-[length:var(--text-body)]">
                {t("biz.contact")}{" "}
                <a
                  className="font-semibold underline underline-offset-2"
                  href="mailto:hello@grieta.app"
                >
                  hello@grieta.app
                </a>
              </p>
            </div>
          </section>

          <section className="mx-auto max-w-[var(--content-max)] px-4 py-10 sm:py-14 md:px-8 md:py-16">
            <h2 className="font-[family-name:var(--font-heading)] text-[length:var(--text-title)] font-bold leading-[var(--leading-tight)]">
              {t("method.title")}
            </h2>
            <p className="mt-3 max-w-[52ch] text-[length:var(--text-body)] text-[var(--color-ink-muted)]">
              {t("method.body")}
            </p>
            <ul className="mt-6 list-disc space-y-2 pl-5 text-[length:var(--text-caption)] text-[var(--color-ink-muted)] sm:text-[length:var(--text-body)]">
              <li>{t("method.sources.hazard")}</li>
              <li>{t("method.sources.usgs")}</li>
              <li>{t("method.sources.osm")}</li>
              <li>{t("method.sources.practice")}</li>
            </ul>
          </section>

          <section
            className="border-t border-[var(--color-concrete-300)] bg-[var(--color-paper-raised)]"
            data-testid="landing-app-info"
          >
            <div className="mx-auto flex max-w-[var(--content-max)] flex-col gap-4 px-4 py-10 sm:flex-row sm:items-end sm:justify-between sm:py-14 md:px-8 md:py-16">
              <div>
                <h2 className="font-[family-name:var(--font-heading)] text-[length:var(--text-title)] font-bold leading-[var(--leading-tight)]">
                  {t("infoTeaser.title")}
                </h2>
                <p className="mt-3 max-w-[46ch] text-[length:var(--text-body)] text-[var(--color-ink-muted)]">
                  {t("infoTeaser.body")}
                </p>
              </div>
              <Link
                href="/info"
                className="inline-flex min-h-11 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-brand)] px-4 text-sm font-semibold text-[var(--color-paper)] hover:opacity-95"
              >
                {t("infoTeaser.cta")}
              </Link>
            </div>
          </section>
        </div>
      </div>

      <footer className="border-t border-[var(--color-concrete-300)] bg-[var(--color-hero-night)] text-[var(--color-paper)]">
        <div className="mx-auto flex max-w-[70rem] flex-col gap-4 px-4 py-10 text-sm md:flex-row md:items-center md:justify-between md:px-8">
          <p>{t("footer.built")}</p>
          <div className="flex flex-wrap gap-4">
            <Link href="/info" className="underline-offset-4 hover:underline">
              {t("footer.appInfo")}
            </Link>
            <Link href="/terms" className="underline-offset-4 hover:underline">
              {t("footer.terms")}
            </Link>
            <Link href="/disclaimer" className="underline-offset-4 hover:underline">
              {t("footer.disclaimer")}
            </Link>
            <Link href="/privacy" className="underline-offset-4 hover:underline">
              {t("footer.privacy")}
            </Link>
            <Link href="/methodology" className="underline-offset-4 hover:underline">
              {t("footer.methodology")}
            </Link>
            <span>{t("footer.mit")}</span>
            <span>{t("footer.osm")}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
