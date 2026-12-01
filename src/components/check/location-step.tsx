"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { ChoiceCardGroup } from "@/components/ui/choice-card";
import { CheckStepHeader } from "@/components/check/check-step-header";
import { HazardBadge } from "@/components/check/hazard-badge";
import { QuakeList, type QuakeListItem } from "@/components/check/quake-list";
import { gridCellId, roundCoord } from "@/lib/geo/grid";
import {
  loadLocationDraft,
  saveLocationDraft,
} from "@/lib/check/draft-store";
import {
  createDebouncedRemoteSaver,
  hydrateDraft,
} from "@/lib/data/draft-sync";
import { SyncBanner } from "@/components/check/sync-banner";
import type { Soil } from "@/domain/types";
import { Link, useRouter } from "@/i18n/navigation";

const MapPicker = dynamic(
  () =>
    import("@/components/check/map-picker").then((m) => m.MapPicker),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[40vh] min-h-[220px] items-center justify-center rounded-[var(--radius-lg)] bg-[var(--color-concrete-100)] text-sm text-[var(--color-ink-muted)]">
        …
      </div>
    ),
  },
);

type GeocodeHit = { label: string; lat: number; lng: number };

type PlaceInfo = {
  label: string;
  street?: string;
  neighbourhood?: string;
  city?: string;
  country?: string;
  countryCode?: string;
};

const DEFAULT = { lat: -12.046, lng: -77.043 };

export function LocationStep() {
  const t = useTranslations("check");
  const tLoc = useTranslations("check.location");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const router = useRouter();
  const [, startTransition] = useTransition();

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GeocodeHit[]>([]);
  const [noResults, setNoResults] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [lat, setLat] = useState(DEFAULT.lat);
  const [lng, setLng] = useState(DEFAULT.lng);
  const [soil, setSoil] = useState<Soil | undefined>(undefined);
  const [hazard, setHazard] = useState<{
    level: 1 | 2 | 3 | 4;
    source: string;
    attribution: string;
    city?: string;
    countryCode?: string;
  } | null>(null);
  const [quakes, setQuakes] = useState<QuakeListItem[]>([]);
  const [place, setPlace] = useState<PlaceInfo | null>(null);
  const [placeLoading, setPlaceLoading] = useState(false);
  const [placeFailed, setPlaceFailed] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const saveRemote = useMemo(() => createDebouncedRemoteSaver(400), []);
  /** When user picks a search hit, skip one reverse overwrite of the query. */
  const skipNextQueryFill = useRef(false);

  useEffect(() => {
    const draft = loadLocationDraft();
    if (draft) {
      setLat(draft.lat);
      setLng(draft.lng);
      setSoil(draft.soil);
      if (draft.label) {
        setQuery(draft.label);
        setPlace({
          label: draft.label,
          street: draft.street,
          neighbourhood: draft.neighbourhood,
          city: draft.city,
          country: draft.country,
          countryCode: draft.countryCode,
        });
      }
      if (draft.hazardLevel && draft.hazardAttribution) {
        setHazard({
          level: draft.hazardLevel,
          source: draft.hazardSource ?? "city_table",
          attribution: draft.hazardAttribution,
          city: draft.city,
          countryCode: draft.countryCode,
        });
      }
    }
    void hydrateDraft().then(() => {
      const remote = loadLocationDraft();
      if (remote) {
        setLat(remote.lat);
        setLng(remote.lng);
        setSoil(remote.soil);
        if (remote.label) {
          setQuery(remote.label);
          setPlace({
            label: remote.label,
            street: remote.street,
            neighbourhood: remote.neighbourhood,
            city: remote.city,
            country: remote.country,
            countryCode: remote.countryCode,
          });
        }
        if (remote.hazardLevel && remote.hazardAttribution) {
          setHazard({
            level: remote.hazardLevel,
            source: remote.hazardSource ?? "city_table",
            attribution: remote.hazardAttribution,
            city: remote.city,
            countryCode: remote.countryCode,
          });
        }
      }
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const handle = window.setTimeout(() => {
      if (query.trim().length < 2) {
        setResults([]);
        setNoResults(false);
        return;
      }
      // Don't re-search while the field shows a reverse-filled label.
      if (place?.label && query === place.label) {
        setResults([]);
        return;
      }
      startTransition(async () => {
        try {
          const res = await fetch(
            `/api/geocode?q=${encodeURIComponent(query)}&locale=${locale}`,
          );
          const body = (await res.json()) as {
            ok: boolean;
            results?: GeocodeHit[];
          };
          if (!body.ok || !body.results?.length) {
            setResults([]);
            setNoResults(true);
            return;
          }
          setResults(body.results);
          setNoResults(false);
        } catch {
          setResults([]);
          setNoResults(true);
        }
      });
    }, 600);
    return () => window.clearTimeout(handle);
  }, [query, locale, hydrated, place?.label]);

  // Hazard + quakes when pin moves
  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;
    const handle = window.setTimeout(() => {
      void (async () => {
        try {
          const [hRes, qRes] = await Promise.all([
            fetch(`/api/hazard?lat=${lat}&lng=${lng}`),
            fetch(`/api/quakes?lat=${lat}&lng=${lng}`),
          ]);
          const hBody = (await hRes.json()) as {
            ok: boolean;
            level?: 1 | 2 | 3 | 4;
            source?: string;
            attribution?: string;
            city?: string;
            countryCode?: string;
          };
          const qBody = (await qRes.json()) as {
            ok: boolean;
            events?: QuakeListItem[];
          };
          if (cancelled) return;
          if (hBody.ok && hBody.level && hBody.attribution) {
            setHazard({
              level: hBody.level,
              source: hBody.source ?? "conservative_default",
              attribution: hBody.attribution,
              city: hBody.city,
              countryCode: hBody.countryCode,
            });
          }
          setQuakes(qBody.events ?? []);
        } catch {
          if (!cancelled) setQuakes([]);
        }
      })();
    }, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(handle);
    };
  }, [lat, lng, hydrated]);

  // Reverse geocode: fill street / city / country from the pin
  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;
    setPlaceLoading(true);
    setPlaceFailed(false);
    const handle = window.setTimeout(() => {
      void (async () => {
        try {
          const res = await fetch(
            `/api/geocode?lat=${lat}&lng=${lng}&locale=${locale}`,
          );
          const body = (await res.json()) as {
            ok: boolean;
            place?: PlaceInfo;
          };
          if (cancelled) return;
          if (!body.ok || !body.place) {
            setPlaceFailed(true);
            setPlaceLoading(false);
            return;
          }
          setPlace(body.place);
          setPlaceFailed(false);
          if (!skipNextQueryFill.current) {
            setQuery(body.place.label);
          }
          skipNextQueryFill.current = false;
          setResults([]);
        } catch {
          if (!cancelled) setPlaceFailed(true);
        } finally {
          if (!cancelled) setPlaceLoading(false);
        }
      })();
    }, 450);
    return () => {
      cancelled = true;
      window.clearTimeout(handle);
    };
  }, [lat, lng, locale, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    const city =
      place?.city ?? hazard?.city ?? (lat < -15 ? "Cochabamba" : "Lima");
    const countryCode =
      place?.countryCode ??
      hazard?.countryCode ??
      (lat < -15 ? "BO" : "PE");
    const location = {
      lat: roundCoord(lat),
      lng: roundCoord(lng),
      label: place?.label,
      street: place?.street,
      neighbourhood: place?.neighbourhood,
      soil,
      hazardLevel: hazard?.level,
      hazardSource: hazard?.source,
      hazardAttribution: hazard?.attribution,
      city,
      country: place?.country,
      countryCode,
      gridCellId: gridCellId(lat, lng),
      updatedAt: new Date().toISOString(),
    };
    saveLocationDraft(location);
    saveRemote({
      currentStep: "location",
      location,
      soil,
      hazardLevel: hazard?.level,
      hazardSource: hazard?.source,
      lat: location.lat,
      lng: location.lng,
      gridCellId: location.gridCellId,
      city,
      countryCode,
    });
  }, [lat, lng, soil, hazard, place, hydrated, saveRemote]);

  const soilOptions = useMemo(
    () =>
      (["firm_flat", "slope", "fill", "riverbank", "unknown"] as Soil[]).map(
        (value) => ({
          value,
          title: tLoc(`soil.${value}.title`),
          hint: tLoc(`soil.${value}.hint`),
        }),
      ),
    [tLoc],
  );

  function useMyLocation() {
    if (!navigator.geolocation) {
      setGeoError(tLoc("geoDenied"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoError(null);
        setLat(pos.coords.latitude);
        setLng(pos.coords.longitude);
      },
      () => setGeoError(tLoc("geoDenied")),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  const [alertMsg, setAlertMsg] = useState<string | null>(null);
  const [navigating, setNavigating] = useState(false);

  function continueToHome() {
    if (navigating) return;
    let nextSoil = soil;
    if (!nextSoil) {
      nextSoil = "unknown";
      setSoil("unknown");
      setAlertMsg(tLoc("missingSoilAlert"));
    }
    setNavigating(true);
    const city =
      place?.city ?? hazard?.city ?? (lat < -15 ? "Cochabamba" : "Lima");
    const countryCode =
      place?.countryCode ??
      hazard?.countryCode ??
      (lat < -15 ? "BO" : "PE");
    // Persist before leave so score path sees soil even if effect hasn't run.
    saveLocationDraft({
      lat: roundCoord(lat),
      lng: roundCoord(lng),
      soil: nextSoil,
      label: place?.label,
      street: place?.street,
      neighbourhood: place?.neighbourhood,
      hazardLevel: hazard?.level,
      hazardSource: hazard?.source,
      hazardAttribution: hazard?.attribution,
      city,
      country: place?.country,
      countryCode,
      gridCellId: gridCellId(lat, lng),
      updatedAt: new Date().toISOString(),
    });
    startTransition(() => {
      router.push("/check/home");
    });
    window.setTimeout(() => setNavigating(false), 8000);
  }

  return (
    <AppShell showNav={false}>
      <div className="mx-auto flex max-w-[var(--wizard-max)] flex-col gap-6">
        <SyncBanner />
        <CheckStepHeader
          current={1}
          label={t("stepLabel")}
          estimateLabel={t("estimate")}
        />
        <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-[var(--color-ink)]">
          {tLoc("title")}
        </h1>
        {alertMsg ? (
          <p
            className="rounded-[var(--radius-md)] border border-[var(--color-level-amber)]/40 bg-[var(--color-level-amber-bg)] px-3 py-2 text-sm text-[var(--color-level-amber)]"
            role="alert"
          >
            {alertMsg}
          </p>
        ) : null}

        <div className="flex flex-col gap-3">
          <label className="text-sm font-medium" htmlFor="geocode-search">
            {tLoc("searchLabel")}
          </label>
          <input
            id="geocode-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={tLoc("searchPlaceholder")}
            className="min-h-[var(--touch-min)] rounded-[var(--radius-md)] border border-[var(--color-concrete-300)] bg-[var(--color-paper-raised)] px-3 text-base text-[var(--color-ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
            autoComplete="street-address"
          />
          {noResults ? (
            <p className="text-sm text-[var(--color-ink-muted)]" role="status">
              {tLoc("noResults")}
            </p>
          ) : null}
          {results.length > 0 ? (
            <ul
              className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-concrete-300)] bg-[var(--color-paper-raised)]"
              role="listbox"
              aria-label={tLoc("searchLabel")}
            >
              {results.map((hit) => (
                <li key={`${hit.label}-${hit.lat}`}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={false}
                    className="flex min-h-[var(--touch-min)] w-full items-center px-3 text-left text-sm hover:bg-[var(--color-concrete-100)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--color-focus-ring)]"
                    onClick={() => {
                      skipNextQueryFill.current = true;
                      setLat(hit.lat);
                      setLng(hit.lng);
                      setQuery(hit.label);
                      setResults([]);
                    }}
                  >
                    {hit.label}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          <Button type="button" variant="secondary" onClick={useMyLocation}>
            {tLoc("useMyLocation")}
          </Button>
          {geoError ? (
            <p className="text-sm text-[var(--color-danger)]" role="alert">
              {geoError}
            </p>
          ) : null}
        </div>

        <MapPicker
          lat={lat}
          lng={lng}
          onMove={(nextLat, nextLng) => {
            setLat(nextLat);
            setLng(nextLng);
          }}
          attribution={tLoc("mapAttribution")}
        />
        <p className="text-sm text-[var(--color-ink-muted)]">
          {tLoc("privacyNote")}
        </p>

        <section
          className="rounded-[var(--radius-md)] border border-[var(--color-concrete-300)] bg-[var(--color-paper-raised)] p-3"
          aria-live="polite"
        >
          <p className="text-sm font-semibold text-[var(--color-ink)]">
            {tLoc("placeCard.title")}
          </p>
          {placeLoading ? (
            <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
              {tLoc("placeCard.loading")}
            </p>
          ) : placeFailed && !place ? (
            <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
              {tLoc("placeCard.failed")}
            </p>
          ) : place ? (
            <dl className="mt-2 space-y-1 text-sm">
              {place.street ? (
                <div className="flex gap-2">
                  <dt className="w-20 shrink-0 text-[var(--color-ink-muted)]">
                    {tLoc("placeCard.street")}
                  </dt>
                  <dd className="font-medium">{place.street}</dd>
                </div>
              ) : null}
              {place.neighbourhood ? (
                <div className="flex gap-2">
                  <dt className="w-20 shrink-0 text-[var(--color-ink-muted)]">
                    {tLoc("placeCard.neighbourhood")}
                  </dt>
                  <dd className="font-medium">{place.neighbourhood}</dd>
                </div>
              ) : null}
              {place.city ? (
                <div className="flex gap-2">
                  <dt className="w-20 shrink-0 text-[var(--color-ink-muted)]">
                    {tLoc("placeCard.city")}
                  </dt>
                  <dd className="font-medium">{place.city}</dd>
                </div>
              ) : null}
              {place.country ? (
                <div className="flex gap-2">
                  <dt className="w-20 shrink-0 text-[var(--color-ink-muted)]">
                    {tLoc("placeCard.country")}
                  </dt>
                  <dd className="font-medium">{place.country}</dd>
                </div>
              ) : null}
              {!place.street &&
              !place.neighbourhood &&
              !place.city &&
              !place.country ? (
                <p className="text-[var(--color-ink-muted)]">{place.label}</p>
              ) : null}
            </dl>
          ) : null}
        </section>

        {hazard ? (
          <div className="space-y-3">
            <HazardBadge
              level={hazard.level}
              label={tLoc("hazard.label")}
              word={tLoc(`hazard.${hazard.level}`)}
              attribution={hazard.attribution}
              attributionLabel={tLoc("hazard.attribution")}
            />
            {hazard.source === "conservative_default" ? (
              <p className="text-sm text-[var(--color-ink-muted)]">
                {tLoc("outsideCoverage")}
              </p>
            ) : null}
            <QuakeList
              title={tLoc("quakes.title")}
              empty={tLoc("quakes.empty")}
              formatMag={(mag) => tLoc("quakes.mag", { mag })}
              events={quakes}
            />
          </div>
        ) : null}

        <ChoiceCardGroup
          name="soil"
          legend={tLoc("soilLegend")}
          options={soilOptions}
          value={soil}
          onChange={(v) => {
            setAlertMsg(null);
            setSoil(v as Soil);
          }}
          columns={2}
        />

        <div className="sticky bottom-0 flex gap-3 bg-[var(--color-paper)] py-3">
          <Link
            href="/"
            className="inline-flex min-h-[var(--touch-min)] flex-1 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-concrete-300)] px-4 font-semibold text-[var(--color-ink)]"
          >
            {tCommon("actions.back")}
          </Link>
          <Button
            className="flex-1"
            disabled={navigating}
            onClick={continueToHome}
          >
            {tLoc("next")}
          </Button>
        </div>
      </div>
    </AppShell>
  );
}
