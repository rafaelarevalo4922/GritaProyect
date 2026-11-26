"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { CrackLine } from "@/components/brand/crack-line";
import { Mascot } from "@/components/brand/mascot";
import { Button } from "@/components/ui/button";
import { MapLayerControls } from "@/components/map/map-layer-controls";
import { MapLegend } from "@/components/map/map-legend";
import { Link } from "@/i18n/navigation";
import {
  DEFAULT_MAP_LAYER_PREFS,
  loadMapLayerPrefs,
  saveMapLayerPrefs,
  type MapLayerPrefs,
} from "@/lib/map/layer-prefs";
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
    "/geo/hazard-pe.geojson",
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
              data.cities.find((c) => c.id === "lima") ??
              null,
          );
        },
      )
      .catch(() => undefined);
  }, [cityId]);


  return (
    <div className="overflow-x-hidden bg-[var(--color-paper)] text-[var(--color-ink)]">
      <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-4 py-4 md:px-8">
        <span className="font-[family-name:var(--font-heading)] text-lg font-bold tracking-tight text-[var(--color-paper)]">
          {tCommon("brand")}
        </span>
        <Link
          href="/check/location"
          className="text-sm font-medium text-[var(--color-paper)]/90 underline-offset-4 hover:underline"
        >
          {tCommon("actions.startCheck")}
        </Link>
      </header>

      <section className="relative isolate min-h-[100svh] overflow-hidden bg-[var(--color-hero-night)] text-[var(--color-paper)]">
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            background:
              "radial-gradient(ellipse 80% 60% at 70% 40%, #1a3a5c 0%, transparent 55%), linear-gradient(180deg, transparent 55%, #0b1c33 100%)",
          }}
          aria-hidden
        />
        <div className="relative mx-auto flex min-h-[100svh] max-w-[70rem] flex-col justify-end px-4 pb-16 pt-24 md:px-8 md:pb-20">
          <p className="mb-3 font-[family-name:var(--font-heading)] text-sm uppercase tracking-[0.2em] text-[var(--color-paper)]/70">
            {tCommon("brand")}
          </p>
          <h1 className="max-w-[18ch] font-[family-name:var(--font-heading)] text-[clamp(2.25rem,6vw,3.75rem)] font-bold leading-[1.05] tracking-tight">
            {t("headline")}
          </h1>
          <p className="mt-4 max-w-[36ch] text-lg text-[var(--color-paper)]/85">
            {t("sub")}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/check/location">
              <Button type="button" className="min-w-[10rem]">
                {tCommon("actions.startCheck")}
              </Button>
            </Link>
            <Link href="/demo">
              <Button
                type="button"
                variant="secondary"
                className="min-w-[10rem] border-[var(--color-paper)]/30 bg-transparent text-[var(--color-paper)] hover:bg-[var(--color-paper)]/10"
              >
                {tCommon("actions.seeDemo")}
              </Button>
            </Link>
          </div>
          <div className="pointer-events-none absolute bottom-8 right-4 hidden opacity-80 md:block md:right-8">
            <Mascot
              className="h-16 w-16 text-[var(--color-paper)]/50"
              title={t("easterEgg")}
            />
          </div>
          <CrackLine
            className="mt-10 max-w-xs text-[var(--color-paper)]/40"
            animated
            label={t("loadingLine")}
          />
        </div>
      </section>

      <section className="mx-auto max-w-[70rem] px-4 py-16 md:px-8 md:py-24">
        <h2 className="font-[family-name:var(--font-heading)] text-3xl font-bold">
          {t("how.title")}
        </h2>
        <p className="mt-2 max-w-[40ch] text-[var(--color-ink-muted)]">
          {t("how.sub")}
        </p>
        <ol className="mt-10 grid gap-8 md:grid-cols-3">
          {(["1", "2", "3"] as const).map((n) => (
            <li key={n} className="border-t border-[var(--color-concrete-300)] pt-4">
              <p className="text-sm font-semibold text-[var(--color-brand)]">
                {t(`how.step${n}.label`)}
              </p>
              <p className="mt-2 font-[family-name:var(--font-heading)] text-xl font-semibold">
                {t(`how.step${n}.title`)}
              </p>
              <p className="mt-2 text-[var(--color-ink-muted)]">
                {t(`how.step${n}.body`)}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-y border-[var(--color-concrete-300)] bg-[var(--color-paper-raised)]">
        <div className="mx-auto grid max-w-[70rem] gap-10 px-4 py-16 md:grid-cols-2 md:px-8 md:py-20">
          <div>
            <h2 className="font-[family-name:var(--font-heading)] text-2xl font-bold">
              {t("means.title")}
            </h2>
            <p className="mt-3 text-[var(--color-ink-muted)]">{t("means.body")}</p>
          </div>
          <div>
            <h2 className="font-[family-name:var(--font-heading)] text-2xl font-bold">
              {t("means.notTitle")}
            </h2>
            <p className="mt-3 text-[var(--color-ink-muted)]">
              {t("means.notBody")}
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[70rem] px-4 py-16 md:px-8 md:py-24">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-[family-name:var(--font-heading)] text-3xl font-bold">
              {t("mapTeaser.title")}
            </h2>
            <p className="mt-2 max-w-[42ch] text-[var(--color-ink-muted)]">
              {t("mapTeaser.sub")}
            </p>
          </div>
          <Link href="/map" className="font-semibold text-[var(--color-brand)] underline-offset-4 hover:underline">
            {t("mapTeaser.cta")}
          </Link>
        </div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <MapLayerControls prefs={layerPrefs} onChange={updateLayers} />
          <label className="text-sm">
            <span className="sr-only">{t("mapTeaser.changeCity")}</span>
            <select
              className="min-h-[var(--touch-min)] rounded-[var(--radius-md)] border border-[var(--color-concrete-300)] bg-[var(--color-paper-raised)] px-3"
              value={cityId}
              data-testid="landing-city-switcher"
              onChange={(e) => setCityId(e.target.value)}
            >
              {(cities.length ? cities : [{ id: "lima", name: "Lima" }]).map(
                (c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ),
              )}
            </select>
          </label>
        </div>
        {city ? (
          <div>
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
              fitToCells
            />
            <MapLegend
              showVulnerability={layerPrefs.showHomes}
              showHazard={layerPrefs.showHazard}
              isDemo={isDemo}
              hazardSource={tMap("hazardSource")}
              hazardUnverified
            />
          </div>
        ) : null}
      </section>

      <section className="bg-[var(--color-concrete-100)]">
        <div className="mx-auto max-w-[70rem] px-4 py-16 md:px-8 md:py-24">
          <h2 className="font-[family-name:var(--font-heading)] text-3xl font-bold">
            {t("biz.title")}
          </h2>
          <p className="mt-2 max-w-[44ch] text-[var(--color-ink-muted)]">
            {t("biz.sub")}
          </p>
          <ul className="mt-10 grid gap-8 md:grid-cols-3">
            {(["engineers", "finance", "cities"] as const).map((key) => (
              <li key={key}>
                <h3 className="font-[family-name:var(--font-heading)] text-xl font-semibold">
                  {t(`biz.${key}.title`)}
                </h3>
                <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
                  {t(`biz.${key}.body`)}
                </p>
                <p className="mt-3 text-sm font-medium">{t(`biz.${key}.price`)}</p>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-sm">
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

      <section className="mx-auto max-w-[70rem] px-4 py-16 md:px-8 md:py-24">
        <h2 className="font-[family-name:var(--font-heading)] text-3xl font-bold">
          {t("method.title")}
        </h2>
        <p className="mt-3 max-w-[52ch] text-[var(--color-ink-muted)]">
          {t("method.body")}
        </p>
        <ul className="mt-6 list-disc space-y-2 pl-5 text-sm text-[var(--color-ink-muted)]">
          <li>{t("method.sources.hazard")}</li>
          <li>{t("method.sources.usgs")}</li>
          <li>{t("method.sources.osm")}</li>
          <li>{t("method.sources.practice")}</li>
        </ul>
      </section>

      <footer className="border-t border-[var(--color-concrete-300)] bg-[var(--color-hero-night)] text-[var(--color-paper)]">
        <div className="mx-auto flex max-w-[70rem] flex-col gap-4 px-4 py-10 text-sm md:flex-row md:items-center md:justify-between md:px-8">
          <p>{t("footer.built")}</p>
          <div className="flex flex-wrap gap-4">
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
