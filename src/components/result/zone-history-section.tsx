"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import type { ZoneHistory, DecadeBucket } from "@/domain/seismic/history-stats";

type RadiusHistory = { radiusKm: number; history: ZoneHistory };

type Bundle = {
  radii: RadiusHistory[];
  source: { name: string; builtAt: string; params: string };
  asOf: string;
};

type Props = {
  lat?: number;
  lng?: number;
};

function DecadeChart({ buckets }: { buckets: DecadeBucket[] }) {
  const max = Math.max(
    1,
    ...buckets.map((b) => b.m5 + b.m6 + b.m7plus),
  );
  return (
    <div className="mt-3 space-y-1" data-testid="zone-history-decades">
      {buckets.map((b) => {
        const total = b.m5 + b.m6 + b.m7plus;
        const w = (total / max) * 100;
        return (
          <div key={b.decade} className="flex items-center gap-2 text-xs">
            <span className="w-12 tabular-nums text-[var(--color-ink-muted)]">
              {b.decade}s
            </span>
            <div className="h-3 flex-1 overflow-hidden rounded-sm bg-[var(--color-concrete-100)]">
              <div
                className="flex h-full"
                style={{ width: `${w}%` }}
                title={`${total}`}
              >
                {b.m5 > 0 ? (
                  <span
                    className="h-full bg-[#c9b02b]"
                    style={{ width: `${(b.m5 / total) * 100}%` }}
                  />
                ) : null}
                {b.m6 > 0 ? (
                  <span
                    className="h-full bg-[#e08a2e]"
                    style={{ width: `${(b.m6 / total) * 100}%` }}
                  />
                ) : null}
                {b.m7plus > 0 ? (
                  <span
                    className="h-full bg-[#8f1d2c]"
                    style={{ width: `${(b.m7plus / total) * 100}%` }}
                  />
                ) : null}
              </div>
            </div>
            <span className="w-6 tabular-nums text-right">{total}</span>
          </div>
        );
      })}
    </div>
  );
}

function RadiusBlock({
  history,
  t,
}: {
  history: ZoneHistory;
  t: ReturnType<typeof useTranslations<"result.zoneHistory">>;
}) {
  return (
    <div
      className="rounded-[var(--radius-md)] border border-[var(--color-concrete-300)] bg-[var(--color-paper)] p-3"
      data-testid={`zone-history-${history.radiusKm}`}
    >
      <p className="text-sm font-semibold">
        {t("radiusTitle", { km: history.radiusKm })}
      </p>
      <ul className="mt-2 space-y-1 text-sm text-[var(--color-ink)]">
        <li>
          {t("totals", {
            since1900: history.totals.since1900,
            since1973: history.totals.since1973,
          })}
        </li>
        <li>
          {t("bands", {
            m5: history.byBand.m5,
            m6: history.byBand.m6,
            m7plus: history.byBand.m7plus,
          })}
        </li>
        {history.strongest ? (
          <li>
            {t("strongest", {
              mag: history.strongest.mag.toFixed(1),
              date: history.strongest.date,
              distanceKm: history.strongest.distanceKm,
              depthKm:
                history.strongest.depthKm != null
                  ? String(history.strongest.depthKm)
                  : "—",
            })}{" "}
            <a
              href={history.strongest.url}
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              {t("usgsLink")}
            </a>
          </li>
        ) : null}
        {history.lastM5 ? (
          <li>
            {t("lastM5", {
              mag: history.lastM5.mag.toFixed(1),
              years: history.lastM5.agoYears,
              months: history.lastM5.agoMonths,
              date: history.lastM5.date,
            })}{" "}
            <a
              href={history.lastM5.url}
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              {t("usgsLink")}
            </a>
          </li>
        ) : null}
        {history.lastM6 ? (
          <li>
            {t("lastM6", {
              mag: history.lastM6.mag.toFixed(1),
              years: history.lastM6.agoYears,
              months: history.lastM6.agoMonths,
              date: history.lastM6.date,
            })}{" "}
            <a
              href={history.lastM6.url}
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              {t("usgsLink")}
            </a>
          </li>
        ) : null}
      </ul>
      {history.byDecade.length > 0 ? (
        <>
          <p className="mt-3 text-xs font-medium text-[var(--color-ink-muted)]">
            {t("timeline")}
          </p>
          <p className="text-[10px] text-[var(--color-ink-muted)]">
            {t("timelineLegend")}
          </p>
          <DecadeChart buckets={history.byDecade} />
        </>
      ) : null}
    </div>
  );
}

/**
 * Epic 22.1 / R48 — Seismic history of your area from the local USGS catalog.
 */
export function ZoneHistorySection({ lat, lng }: Props) {
  const t = useTranslations("result.zoneHistory");
  const [bundle, setBundle] = useState<Bundle | null>(null);

  useEffect(() => {
    if (lat == null || lng == null) return;
    const params = new URLSearchParams({
      lat: String(lat),
      lng: String(lng),
    });
    void fetch(`/api/zone/history?${params}`)
      .then((r) => r.json())
      .then((json: { ok?: boolean } & Partial<Bundle>) => {
        if (json.ok && json.radii && json.source) {
          setBundle({
            radii: json.radii,
            source: json.source,
            asOf: json.asOf ?? "",
          });
        }
      })
      .catch(() => setBundle(null));
  }, [lat, lng]);

  if (lat == null || lng == null || !bundle) return null;

  return (
    <section className="space-y-3" data-testid="zone-history">
      <h3 className="font-[family-name:var(--font-heading)] text-base font-semibold">
        {t("title")}
      </h3>
      <div className="grid gap-3 lg:grid-cols-2">
        {bundle.radii.map(({ history }) => (
          <RadiusBlock key={history.radiusKm} history={history} t={t} />
        ))}
      </div>
      <p className="text-xs text-[var(--color-ink-muted)]">
        {t("source", {
          name: bundle.source.name,
          builtAt: bundle.source.builtAt.slice(0, 10),
        })}{" "}
        {t("completeness")}
      </p>
    </section>
  );
}
