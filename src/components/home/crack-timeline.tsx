"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { WIDTH_BAND_ORDER, trend } from "@/domain/monitoring";
import type { WidthBand } from "@/domain/types";
import {
  ensureDemoHome,
  getCrack,
  updateCrackRecords,
} from "@/lib/home/store";

type CrackTimelineProps = { crackId: string };

export function CrackTimeline({ crackId }: CrackTimelineProps) {
  const t = useTranslations("home");
  const tWidth = useTranslations("check.confirm.width");
  const [tick, setTick] = useState(0);
  const [width, setWidth] = useState<WidthBand>("fine");

  useEffect(() => {
    ensureDemoHome();
    setTick((n) => n + 1);
  }, []);

  const pair = useMemo(() => {
    void tick;
    return getCrack(crackId);
  }, [crackId, tick]);

  if (!pair) {
    return (
      <AppShell>
        <p className="text-[var(--color-ink-muted)]">{t("crackNotFound")}</p>
        <Link href="/home" className="mt-4 inline-block underline">
          {t("backHome")}
        </Link>
      </AppShell>
    );
  }

  const { crack } = pair;
  const tr = trend(crack.records);

  function addRecord() {
    const next = [
      ...crack.records,
      {
        recordedAt: new Date().toISOString(),
        width,
      },
    ];
    updateCrackRecords(crackId, next);
    setTick((n) => n + 1);
  }

  return (
    <AppShell>
      <Link href="/home" className="text-sm text-[var(--color-brand)] underline">
        {t("backHome")}
      </Link>
      <h1 className="mt-4 font-[family-name:var(--font-heading)] text-2xl font-bold">
        {crack.label}
      </h1>
      <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
        {t(`trend.${tr}`)}
      </p>

      {tr === "growing" ? (
        <p
          className="mt-4 rounded-[var(--radius-md)] bg-[var(--color-level-amber-bg)] px-3 py-2 text-sm text-[var(--color-level-amber)]"
          role="status"
        >
          {t("growingNotice")}
        </p>
      ) : null}

      <section className="mt-8" aria-labelledby="band-chart">
        <h2 id="band-chart" className="mb-3 font-semibold">
          {t("bandChart")}
        </h2>
        <ol className="space-y-3">
          {crack.records.map((r) => {
            const idx =
              r.width === "unknown"
                ? 0
                : Math.max(0, WIDTH_BAND_ORDER.indexOf(r.width));
            return (
              <li key={r.recordedAt + r.width} className="text-sm">
                <div className="mb-1 flex justify-between gap-2">
                  <span>{r.recordedAt.slice(0, 10)}</span>
                  <span>
                    {r.width === "unknown"
                      ? tWidth("unknown")
                      : tWidth(r.width)}
                  </span>
                </div>
                <div className="h-2 w-full rounded bg-[var(--color-concrete-100)]">
                  <div
                    className="h-2 rounded bg-[var(--color-brand)]"
                    style={{
                      width: `${((idx + 1) / WIDTH_BAND_ORDER.length) * 100}%`,
                    }}
                  />
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="mt-10" aria-labelledby="add-photo">
        <h2 id="add-photo" className="mb-3 font-semibold">
          {t("addPhoto")}
        </h2>
        <label className="block text-sm">
          <span className="mb-1 block text-[var(--color-ink-muted)]">
            {t("newWidth")}
          </span>
          <select
            className="min-h-[var(--touch-min)] w-full max-w-xs rounded-[var(--radius-md)] border border-[var(--color-concrete-300)] bg-[var(--color-paper-raised)] px-3"
            value={width}
            onChange={(e) => setWidth(e.target.value as WidthBand)}
          >
            {WIDTH_BAND_ORDER.map((b) => (
              <option key={b} value={b}>
                {tWidth(b)}
              </option>
            ))}
          </select>
        </label>
        <Button type="button" className="mt-3" onClick={addRecord}>
          {t("saveRecord")}
        </Button>
      </section>
    </AppShell>
  );
}
