"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { LevelBadge } from "@/components/ui/level-badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { ensureDemoHome, loadHomes, type HomeEntry } from "@/lib/home/store";

/**
 * Compact “My homes” dashboard strip on the landing page.
 */
export function LandingDashboard() {
  const t = useTranslations("landing.dashboard");
  const tHome = useTranslations("home");
  const tLevel = useTranslations("result.level");
  const [homes, setHomes] = useState<HomeEntry[]>([]);

  useEffect(() => {
    const list = loadHomes();
    if (list.length === 0) ensureDemoHome();
    setHomes(loadHomes().slice(0, 3));
  }, []);

  return (
    <section
      id="landing-dashboard"
      className="border-t border-white/10 text-[var(--color-paper)]"
      aria-labelledby="landing-dashboard-heading"
    >
      <div className="mx-auto max-w-[70rem] px-4 py-16 md:px-8 md:py-20">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-paper)]/55">
              {t("eyebrow")}
            </p>
            <h2
              id="landing-dashboard-heading"
              className="font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight"
            >
              {t("title")}
            </h2>
            <p className="mt-2 max-w-[44ch] text-[var(--color-paper)]/75">
              {t("sub")}
            </p>
          </div>
          <Link href="/home">
            <Button
              type="button"
              variant="secondary"
              className="border-white/25 bg-transparent text-[var(--color-paper)] hover:bg-white/10"
            >
              {t("openFull")}
            </Button>
          </Link>
        </div>

        {homes.length === 0 ? (
          <div className="rounded-[var(--radius-lg)] border border-white/15 bg-white/5 p-6">
            <p className="text-[var(--color-paper)]/80">{tHome("emptyDescription")}</p>
            <Link href="/check/location" className="mt-4 inline-block">
              <Button type="button">{tHome("startCheck")}</Button>
            </Link>
          </div>
        ) : (
          <ul className="grid gap-4 md:grid-cols-3">
            {homes.map((home) => (
              <li key={home.id}>
                <article className="h-full rounded-[var(--radius-lg)] border border-white/12 bg-white/5 p-4 shadow-[var(--shadow-1)] backdrop-blur-sm transition-[transform,background-color] duration-[var(--duration-med)] hover:bg-white/10 motion-safe:hover:-translate-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-[family-name:var(--font-heading)] text-lg font-semibold">
                      {home.label}
                    </h3>
                    {home.isDemo ? (
                      <span className="rounded-[var(--radius-sm)] bg-[var(--color-level-amber-bg)] px-2 py-0.5 text-xs font-semibold text-[var(--color-level-amber)]">
                        {tHome("demoBadge")}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-sm text-[var(--color-paper)]/65">
                    {home.city} · {home.completedAt.slice(0, 10)}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <LevelBadge
                      level={home.level}
                      label={tLevel(`${home.level}.word`)}
                    />
                    <span className="tabular-nums text-sm font-semibold">
                      {tHome("index", { value: home.riskIndex })}
                    </span>
                  </div>
                  <Link
                    href={`/result/${home.id}`}
                    className="mt-4 inline-flex text-sm font-semibold text-[var(--color-brand)] underline-offset-4 hover:underline"
                    style={{ color: "#7dd3d3" }}
                  >
                    {tHome("viewResult")}
                  </Link>
                </article>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
