"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Logo } from "@/components/brand/logo";
import { LevelBadge } from "@/components/ui/level-badge";
import { Disclaimer } from "@/components/ui/disclaimer";
import { ReasonRow } from "@/components/result/reason-row";
import { ActionItem } from "@/components/result/action-item";
import type { ShareReportPayload } from "@/lib/report/share";
import { actionMessageKey } from "@/lib/i18n/action-key";
import {
  LEVEL_BECAUSE,
  resolveReasonTitle,
} from "@/lib/i18n/reason-label";

export default function SharedReportPage() {
  const params = useParams<{ token: string }>();
  const t = useTranslations("report");
  const tResult = useTranslations("result");
  const tReason = useTranslations("reason");
  const tAction = useTranslations("action");
  const [report, setReport] = useState<ShareReportPayload | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const token = params.token;
    if (!token) return;
    void (async () => {
      const res = await fetch(`/api/report/${encodeURIComponent(token)}`);
      if (!res.ok) {
        setNotFound(true);
        return;
      }
      const json = (await res.json()) as {
        ok: boolean;
        report?: ShareReportPayload;
      };
      if (!json.ok || !json.report) {
        setNotFound(true);
        return;
      }
      setReport(json.report);
    })();
  }, [params.token]);

  if (notFound) {
    return (
      <main className="mx-auto max-w-[48rem] px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">{t("notFound")}</h1>
      </main>
    );
  }

  if (!report) {
    return (
      <main className="mx-auto max-w-[48rem] px-4 py-16">
        <p className="text-[var(--color-ink-muted)]">…</p>
      </main>
    );
  }

  const maxContribution = Math.max(
    1,
    ...report.reasons
      .filter((r) => !r.code.startsWith("red_flag."))
      .map((r) => r.contribution),
  );

  const pdfHref = `/api/report/${encodeURIComponent(String(params.token))}/pdf`;

  return (
    <main className="mx-auto max-w-[48rem] bg-[var(--color-paper)] px-4 py-8 text-[var(--color-ink)] print:max-w-none">
      <header className="mb-8 flex flex-wrap items-start justify-between gap-4 border-b border-[var(--color-concrete-300)] pb-4">
        <div>
          <Logo className="h-8 w-36" title="Grieta" />
          <h1 className="mt-3 text-2xl font-bold">{t("title")}</h1>
          <p className="text-sm text-[var(--color-ink-muted)]">
            {report.completedAt.slice(0, 10)} · {t("configVersion")}:{" "}
            {report.configVersion}
            {report.city ? ` · ${report.city}` : ""}
          </p>
        </div>
        <a
          href={pdfHref}
          className="inline-flex min-h-[var(--touch-min)] items-center rounded-[var(--radius-md)] bg-[var(--color-brand)] px-4 font-semibold text-white print:hidden"
        >
          {t("downloadPdf")}
        </a>
      </header>

      <section className="mb-6 space-y-2" data-testid="report-summary">
        <LevelBadge
          level={report.level}
          label={tResult(`level.${report.level}.word`)}
        />
        <p className="text-lg">{tResult(`level.${report.level}.summary`)}</p>
        <p className="text-sm text-[var(--color-ink-muted)]">
          {tResult("riskIndex")}: {report.riskIndex}
          <sup className="ml-0.5" title={tResult("riskIndexFootnote")}>
            *
          </sup>
        </p>
        {report.confidence ? (
          <p className="text-sm">
            {tResult("confidence.title")}:{" "}
            {tResult(`confidence.band.${report.confidence.band}`)} (
            {Math.round(report.confidence.score * 100)}%)
          </p>
        ) : null}
      </section>

      <section className="mb-6 space-y-2" data-testid="report-why">
        <h2 className="font-semibold">{tResult("why")}</h2>
        {report.reasons.slice(0, 6).map((r) => (
          <ReasonRow
            key={`${r.code}-${r.contribution}`}
            title={resolveReasonTitle(r.code, tReason, tResult)}
            contribution={r.code.startsWith("red_flag.") ? 0 : r.contribution}
            maxContribution={maxContribution}
            showBar={!r.code.startsWith("red_flag.")}
            badge={
              r.code.startsWith("red_flag.")
                ? tResult("redAlertBadge")
                : undefined
            }
          />
        ))}
      </section>

      <section className="mb-6 space-y-2" data-testid="report-actions">
        <h2 className="font-semibold">{tResult("whatToDo")}</h2>
        {report.recommendations.map((a) => (
          <ActionItem
            key={a.code}
            urgencyLabel={tResult(`urgency.${a.urgency}`)}
            title={tAction(actionMessageKey(a.code))}
            because={
              LEVEL_BECAUSE.has(a.because)
                ? tResult(
                    `becauseReasons.${a.because.replace(".", "_")}` as
                      | "becauseReasons.level_red"
                      | "becauseReasons.level_yellow"
                      | "becauseReasons.level_green",
                  )
                : tResult("becauseOf", {
                    reason: resolveReasonTitle(a.because, tReason, tResult),
                  })
            }
          />
        ))}
      </section>

      <section className="mb-6 space-y-1 text-sm" data-testid="report-context">
        <h2 className="font-semibold">{tResult("context")}</h2>
        <p>
          Hazard {report.hazardLevel ?? "—"} · {tResult("soil")}{" "}
          {report.soil ?? "—"} · {tResult("typology")} {report.typology ?? "—"} ·{" "}
          {tResult("floors")} {report.floors ?? "—"}
          {report.city ? ` · ${report.city}` : ""}
        </p>
        <p className="text-xs text-[var(--color-ink-muted)]">
          {t("provenance.hazard", {
            source: report.provenance?.hazardSource ?? "—",
          })}
        </p>
      </section>


      <section className="mb-6 space-y-1 text-sm" data-testid="report-methods">
        <h2 className="font-semibold">{t("dataMethods")}</h2>
        {report.provenance ? (
          <ul className="space-y-1 text-[var(--color-ink-muted)]">
            <li>
              {t("provenance.hazard", {
                source: report.provenance.hazardSource,
              })}
            </li>
            <li>
              {t("provenance.soil", { source: report.provenance.soilSource })}
            </li>
            <li>
              {t("provenance.config", {
                version: report.provenance.rulesVersion ?? report.configVersion,
              })}
            </li>
            <li>
              {t("provenance.ai", {
                model: report.provenance.aiModelId ?? t("provenance.aiNone"),
              })}
            </li>
            <li>
              {t("provenance.app", { version: report.provenance.appVersion })}
            </li>
          </ul>
        ) : (
          <p className="text-[var(--color-ink-muted)]">
            {t("provenance.config", { version: report.configVersion })}
          </p>
        )}
      </section>

      <Disclaimer>{t("disclaimer")}</Disclaimer>
      <p className="mt-4 text-xs text-[var(--color-ink-muted)]">
        {t("methodology")}
      </p>
      <p className="mt-2 text-xs text-[var(--color-ink-muted)]">
        {t("noPrediction")}
      </p>
    </main>
  );
}
