"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { AppShell } from "@/components/layout/app-shell";
import { LevelBadge } from "@/components/ui/level-badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import {
  crackTrendLabel,
  ensureDemoHome,
  loadHomes,
  removeHome,
  type HomeEntry,
} from "@/lib/home/store";
import {
  getSavedResult,
  removeSavedResult,
} from "@/lib/home/result-history";
import { getClientFeatures } from "@/lib/features-client";

export function HomeDashboard() {
  const t = useTranslations("home");
  const tLevel = useTranslations("result.level");
  const tConf = useTranslations("result.confidence.band");
  const [homes, setHomes] = useState<HomeEntry[]>([]);
  const features = getClientFeatures();

  function refresh() {
    const list = loadHomes();
    if (list.length === 0) ensureDemoHome();
    setHomes(loadHomes());
  }

  useEffect(() => {
    refresh();
  }, []);

  function onRemoveDemo(id: string) {
    removeSavedResult(id);
    removeHome(id);
    setHomes(loadHomes());
  }

  const dueReminders = features.reminders
    ? homes.flatMap((home) =>
        home.cracks
          .filter(
            (c) =>
              c.reminderAt &&
              c.reminderAt <= new Date().toISOString().slice(0, 10),
          )
          .map((c) => ({ homeId: home.id, crack: c })),
      )
    : [];

  if (homes.length === 0) {
    return (
      <AppShell>
        <h1 className="mb-6 font-[family-name:var(--font-heading)] text-2xl font-bold">
          {t("title")}
        </h1>
        <EmptyState title={t("emptyTitle")} description={t("emptyDescription")} />
        <div className="mt-4 text-center">
          <Link href="/check/location">
            <Button type="button">{t("startCheck")}</Button>
          </Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold">
          {t("title")}
        </h1>
        <Link href="/check/location">
          <Button type="button">{t("startCheck")}</Button>
        </Link>
      </div>
      <p className="mb-4 text-sm text-[var(--color-ink-muted)]">
        {t("savedLocally")}
      </p>
      {dueReminders.length > 0 ? (
        <div
          className="mb-6 rounded-[var(--radius-md)] border border-[var(--color-level-amber)] bg-[var(--color-level-amber-bg)] p-3 text-sm text-[var(--color-level-amber)]"
          role="status"
        >
          <p className="font-semibold">{t("reminderBannerTitle")}</p>
          <ul className="mt-2 space-y-1">
            {dueReminders.map(({ crack }) => (
              <li key={crack.id}>
                <Link href={`/cracks/${crack.id}`} className="underline">
                  {crack.label} · {crack.reminderAt}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <ul className="space-y-6">
        {homes.map((home) => {
          const hasResult = Boolean(getSavedResult(home.id));
          return (
            <li
              key={home.id}
              className="surface-raised p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-[family-name:var(--font-heading)] text-xl font-semibold">
                      {home.label}
                    </p>
                    {home.isDemo ? (
                      <span className="rounded-[var(--radius-sm)] bg-[var(--color-level-amber-bg)] px-2 py-0.5 text-xs font-semibold text-[var(--color-level-amber)]">
                        {t("demoBadge")}
                      </span>
                    ) : null}
                  </div>
                  <p className="text-sm text-[var(--color-ink-muted)]">
                    {home.city} · {home.completedAt.slice(0, 10)} ·{" "}
                    <span className="tabular-nums">{home.riskIndex}</span>
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <LevelBadge
                      level={home.level}
                      label={tLevel(`${home.level}.word`)}
                    />
                    {home.confidenceBand ? (
                      <span className="text-xs text-[var(--color-ink-muted)]">
                        {t("confidence", {
                          band: tConf(
                            home.confidenceBand as "low" | "medium" | "high",
                          ),
                        })}
                      </span>
                    ) : null}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {hasResult || home.id.startsWith("check-") || home.id === "demo-lima" ? (
                    <Link href={`/result/${home.id}`}>
                      <Button type="button" variant="secondary">
                        {t("viewResult")}
                      </Button>
                    </Link>
                  ) : null}
                  <Link href="/check/location">
                    <Button type="button" variant="tertiary">
                      {t("recheck")}
                    </Button>
                  </Link>
                  {home.isDemo ? (
                    <Button
                      type="button"
                      variant="tertiary"
                      onClick={() => onRemoveDemo(home.id)}
                    >
                      {t("removeDemo")}
                    </Button>
                  ) : null}
                </div>
              </div>
              {home.cracks.length > 0 ? (
                <ul className="mt-4 space-y-2">
                  {home.cracks.map((crack) => {
                    const tr = crackTrendLabel(crack.records);
                    return (
                      <li key={crack.id}>
                        <Link
                          href={`/cracks/${crack.id}`}
                          className="flex min-h-[var(--touch-min)] items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--color-line)] bg-[var(--color-paper)] px-3"
                        >
                          <span>
                            <span className="font-medium">{crack.label}</span>
                            {crack.reminderAt ? (
                              <span className="ml-2 text-xs text-[var(--color-level-amber)]">
                                {t("reminder", { date: crack.reminderAt })}
                              </span>
                            ) : null}
                          </span>
                          <span
                            className={
                              tr === "growing"
                                ? "text-sm font-semibold text-[var(--color-level-amber)]"
                                : "text-sm text-[var(--color-ink-muted)]"
                            }
                          >
                            {t(`trend.${tr}`)}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              ) : null}
            </li>
          );
        })}
      </ul>
    </AppShell>
  );
}
