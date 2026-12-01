"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { AppShell } from "@/components/layout/app-shell";
import { LevelBadge } from "@/components/ui/level-badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { PageTransition } from "@/components/motion/page-transition";
import { StaggerList } from "@/components/motion/stagger-list";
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
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { Level } from "@/domain/levels";

const LEVEL_STRIPE: Record<Level, string> = {
  green: "var(--color-level-green)",
  yellow: "var(--color-level-amber)",
  red: "var(--color-level-red)",
};

function DashboardHero({
  title,
  subtitle,
  meta,
  action,
}: {
  title: string;
  subtitle: string;
  meta?: string;
  action?: ReactNode;
}) {
  return (
    <header
      id="dashboard-hero"
      className="relative -mx-4 -mt-[calc(var(--header-h)+1.25rem)] mb-2 overflow-hidden rounded-none border-b border-white/10 bg-[var(--color-hero-night)] px-4 pb-8 pt-[calc(var(--header-h)+2rem)] text-[var(--color-paper)] sm:rounded-b-[var(--radius-lg)] sm:border-x sm:border-b sm:px-6"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background:
            "radial-gradient(ellipse 70% 80% at 85% 20%, #1a3a5c 0%, transparent 55%)",
        }}
        aria-hidden
      />
      <div className="relative flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold tracking-tight md:text-3xl">
            {title}
          </h1>
          <p className="max-w-[44ch] text-sm text-[var(--color-paper)]/75">
            {subtitle}
          </p>
          {meta ? (
            <p className="text-xs text-[var(--color-paper)]/55">{meta}</p>
          ) : null}
        </div>
        {action}
      </div>
    </header>
  );
}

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
      <AppShell darkZoneId="dashboard-hero" initialHeaderTone="dark">
        <PageTransition className="space-y-6">
          <DashboardHero title={t("title")} subtitle={t("subtitle")} />
          <EmptyState title={t("emptyTitle")} description={t("emptyDescription")} />
          <div className="text-center">
            <Link href="/check/location">
              <Button type="button">{t("startCheck")}</Button>
            </Link>
          </div>
        </PageTransition>
      </AppShell>
    );
  }

  return (
    <AppShell darkZoneId="dashboard-hero" initialHeaderTone="dark">
      <PageTransition className="space-y-6">
        <DashboardHero
          title={t("title")}
          subtitle={t("subtitle")}
          meta={
            isSupabaseConfigured()
              ? t("savedCloud")
              : `${t("savedLocally")} · ${t("cloudMissing")}`
          }
          action={
            <Link href="/check/location">
              <Button type="button">{t("startCheck")}</Button>
            </Link>
          }
        />

        {dueReminders.length > 0 ? (
          <div
            className="rounded-[var(--radius-lg)] border border-[var(--color-level-amber)]/40 bg-[var(--color-level-amber-bg)] p-4 text-sm text-[var(--color-level-amber)] shadow-[var(--shadow-1)]"
            role="status"
          >
            <p className="font-semibold">{t("reminderBannerTitle")}</p>
            <ul className="mt-2 space-y-1">
              {dueReminders.map(({ crack }) => (
                <li key={crack.id}>
                  <Link
                    href={`/cracks/${crack.id}`}
                    className="font-medium underline-offset-2 hover:underline"
                  >
                    {crack.label} · {crack.reminderAt}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <StaggerList className="space-y-4" as="ul">
          {homes.map((home) => {
            const hasResult = Boolean(getSavedResult(home.id));
            return (
              <article
                key={home.id}
                className="surface-raised relative overflow-hidden p-0 transition-[box-shadow,transform] duration-[var(--duration-med)] ease-[var(--ease-out)] hover:shadow-[var(--shadow-2)] motion-safe:hover:-translate-y-0.5"
                style={{
                  borderLeftWidth: 4,
                  borderLeftColor: LEVEL_STRIPE[home.level],
                }}
              >
                  <div className="flex flex-wrap items-start justify-between gap-4 p-4 sm:p-5">
                    <div className="min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-[family-name:var(--font-heading)] text-xl font-semibold tracking-tight">
                          {home.label}
                        </h2>
                        {home.isDemo ? (
                          <span className="rounded-[var(--radius-sm)] bg-[var(--color-level-amber-bg)] px-2 py-0.5 text-xs font-semibold text-[var(--color-level-amber)]">
                            {t("demoBadge")}
                          </span>
                        ) : null}
                      </div>
                      <p className="text-sm text-[var(--color-ink-muted)]">
                        {home.city} · {home.completedAt.slice(0, 10)}
                      </p>
                      <div className="flex flex-wrap items-center gap-3">
                        <LevelBadge
                          level={home.level}
                          label={tLevel(`${home.level}.word`)}
                        />
                        <span className="tabular-nums text-sm font-semibold text-[var(--color-ink)]">
                          {t("index", { value: home.riskIndex })}
                        </span>
                        {home.confidenceBand ? (
                          <span className="text-xs text-[var(--color-ink-muted)]">
                            {t("confidence", {
                              band: tConf(
                                home.confidenceBand as
                                  | "low"
                                  | "medium"
                                  | "high",
                              ),
                            })}
                          </span>
                        ) : null}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {hasResult ||
                      home.id.startsWith("check-") ||
                      home.id === "demo-lima" ? (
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
                    <ul className="space-y-2 border-t border-[var(--color-line)] bg-[var(--color-paper-sunken)]/60 px-4 py-3 sm:px-5">
                      {home.cracks.map((crack) => {
                        const tr = crackTrendLabel(crack.records);
                        return (
                          <li key={crack.id}>
                            <Link
                              href={`/cracks/${crack.id}`}
                              className="flex min-h-[var(--touch-min)] items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--color-line)] bg-[var(--color-paper-raised)] px-3 transition-colors duration-[var(--duration-fast)] hover:border-[var(--color-brand)]/40"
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
              </article>
            );
          })}
        </StaggerList>
      </PageTransition>
    </AppShell>
  );
}
