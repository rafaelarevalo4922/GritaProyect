"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Disclaimer } from "@/components/ui/disclaimer";
import { LevelPanel } from "@/components/result/level-panel";
import { ReasonRow } from "@/components/result/reason-row";
import { ActionItem } from "@/components/result/action-item";
import { ShareSheet } from "@/components/result/share-sheet";
import { XRayHouse } from "@/components/result/xray-house";
import { SafetyGuarantees } from "@/components/result/safety-guarantees";
import { PendingReviewBanner } from "@/components/result/pending-review-banner";
import { ConfidenceChip } from "@/components/result/confidence-chip";
import { HistoricalShakingCard } from "@/components/result/historical-shaking-card";
import { ZoneHistorySection } from "@/components/result/zone-history-section";
import { RecurrenceSection } from "@/components/result/recurrence-section";
import { ScenarioImpactSection } from "@/components/result/scenario-impact-section";
import { TsunamiSectionView } from "@/components/result/tsunami-section";
import { LocationZoneMap } from "@/components/result/location-zone-map";
import { SourceFootnote } from "@/components/result/source-footnote";
import { HazardBadge } from "@/components/check/hazard-badge";





import { Toast } from "@/components/ui/toast";
import { PageTransition } from "@/components/motion/page-transition";
import { StaggerList } from "@/components/motion/stagger-list";
import { Share2, UserSearch } from "@/components/icons/lucide";
import type { AssessmentInput, Diagnosis, Urgency } from "@/domain/types";
import { Link } from "@/i18n/navigation";
import { getClientFeatures } from "@/lib/features-client";
import { actionMessageKey } from "@/lib/i18n/action-key";
import {
  LEVEL_BECAUSE,
  isRedFlagReason,
  resolveReasonTitle,
} from "@/lib/i18n/reason-label";

export type StoredDiagnosis = {
  input: AssessmentInput;
  diagnosis: Diagnosis;
  city?: string;
  countryCode?: string;
  hazardAttribution?: string;
  lat?: number;
  lng?: number;
};

type ResultViewProps = {
  data: StoredDiagnosis;
  /** Persisted home / history id when known. */
  resultId?: string;
};

const URGENCY_ORDER: Urgency[] = ["now", "month", "plan"];

function becauseLabel(
  code: string,
  t: ReturnType<typeof useTranslations<"result">>,
  tReason: ReturnType<typeof useTranslations<"reason">>,
): string {
  if (LEVEL_BECAUSE.has(code)) {
    return t(`becauseReasons.${code.replace(".", "_")}`);
  }
  const title = resolveReasonTitle(code, tReason, t);
  return t("becauseOf", { reason: title });
}

export function ResultView({ data }: ResultViewProps) {
  const t = useTranslations("result");
  const tDemo = useTranslations("demo");
  const tAction = useTranslations("action");
  const tReason = useTranslations("reason");
  const tLoc = useTranslations("check.location");
  const tHome = useTranslations("check.home");
  const tErrors = useTranslations("errors");
  const locale = useLocale();
  const { diagnosis, input } = data;
  const [expanded, setExpanded] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [creating, setCreating] = useState(false);
  const [isDemo, setIsDemo] = useState(false);
  const [shareError, setShareError] = useState(false);

  useEffect(() => {
    setIsDemo(sessionStorage.getItem("grieta.isDemo") === "1");
  }, []);

  const redReasons = useMemo(
    () => diagnosis.reasons.filter((r) => isRedFlagReason(r.code)),
    [diagnosis.reasons],
  );
  const otherReasons = useMemo(
    () => diagnosis.reasons.filter((r) => !isRedFlagReason(r.code)),
    [diagnosis.reasons],
  );

  const maxContribution = useMemo(() => {
    return Math.max(1, ...otherReasons.map((r) => r.contribution));
  }, [otherReasons]);

  const shownReasons = expanded ? otherReasons : otherReasons.slice(0, 3);

  const grouped = URGENCY_ORDER.map((u) => ({
    urgency: u,
    items: diagnosis.recommendations.filter((a) => a.urgency === u),
  })).filter((g) => g.items.length > 0);

  const timelineFlat = grouped.flatMap((g) =>
    g.items.map((a) => ({ ...a, urgency: g.urgency })),
  );

  const typologyLabel = (() => {
    try {
      return tHome(`questions.typology.options.${input.typology}.title`);
    } catch {
      return input.typology;
    }
  })();

  const showFindPro =
    diagnosis.level !== "green" && getClientFeatures().prosDirectory;

  async function openShare() {
    setCreating(true);
    setShareError(false);
    try {
      const res = await fetch("/api/report/share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          diagnosis,
          assessmentId:
            window.localStorage.getItem("grieta.check.assessmentId.v1") ??
            undefined,
          input: {
            soil: input.soil,
            typology: input.typology,
            floors: input.floors,
            hazardLevel: input.hazardLevel,
          },
          city: data.city,
          countryCode: data.countryCode,
        }),
      });
      const json = (await res.json()) as { ok: boolean; token?: string };
      if (!json.ok || !json.token) {
        setShareError(true);
        return;
      }
      const origin = window.location.origin;
      setShareUrl(`${origin}/${locale}/report/${json.token}`);
      setShareOpen(true);
    } catch {
      setShareError(true);
    } finally {
      setCreating(false);
    }
  }

  return (
    <AppShell>
      <PageTransition className="mx-auto max-w-[var(--content-max)] space-y-8 pb-[calc(var(--sticky-action-h)+1.5rem)] md:pb-8">
        {isDemo ? (
          <p
            className="rounded-[var(--radius-md)] bg-[var(--color-level-amber-bg)] px-3 py-2 text-sm text-[var(--color-level-amber)]"
            role="status"
          >
            {tDemo("banner")}
          </p>
        ) : null}
        {diagnosis.level === "red" ? (
          <div
            className="rounded-[var(--radius-md)] border border-[var(--color-level-red-line)] bg-[var(--color-level-red-bg)] p-4 text-[var(--color-level-red)]"
            role="alert"
          >
            <p className="font-semibold">{t("redBanner.title")}</p>
            <p className="mt-1 text-sm">{t("redBanner.body")}</p>
            <a
              className="mt-2 inline-block text-sm font-semibold underline"
              href={
                data.countryCode === "BO"
                  ? "https://www.defensacivil.gob.bo/"
                  : "https://www.gob.pe/indeci"
              }
              target="_blank"
              rel="noopener noreferrer"
            >
              {t("redBanner.civilDefense")}
            </a>
          </div>
        ) : null}

        <PendingReviewBanner />

        <LevelPanel
          diagnosis={diagnosis}
          levelWord={t(`level.${diagnosis.level}.word`)}
          summary={t(`level.${diagnosis.level}.summary`)}
          riskLabel={t("riskIndex")}
          riskFootnote={t("riskIndexFootnote")}
          storyCrackLabel={t("storyCrack")}
          noPrediction={t("noPrediction")}
        />

        {diagnosis.confidence ? (
          <ConfidenceChip confidence={diagnosis.confidence} />
        ) : null}

        {/* R53.1: why → what to do → your home → seismic context → scenario → methods → disclaimer */}
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="space-y-6">
            {redReasons.length > 0 ? (
              <section className="space-y-3">
                <h2 className="font-[family-name:var(--font-heading)] text-lg font-semibold">
                  {t("whyRed")}
                </h2>
                <StaggerList className="space-y-2" as="ul">
                  {redReasons.map((r) => (
                    <ReasonRow
                      key={`red-${r.code}`}
                      title={resolveReasonTitle(r.code, tReason, t)}
                      contribution={0}
                      maxContribution={1}
                      showBar={false}
                      badge={t("redAlertBadge")}
                      emphasis="red"
                    />
                  ))}
                </StaggerList>
              </section>
            ) : null}

            <section className="space-y-3">
              <h2 className="font-[family-name:var(--font-heading)] text-lg font-semibold">
                {t("why")}
              </h2>
              <StaggerList className="space-y-2" as="ul">
                {shownReasons.map((r) => (
                  <ReasonRow
                    key={`${r.code}-${r.contribution}`}
                    title={resolveReasonTitle(r.code, tReason, t)}
                    contribution={r.contribution}
                    maxContribution={maxContribution}
                    showBar
                  />
                ))}
              </StaggerList>
              {otherReasons.length > 3 ? (
                <Button
                  type="button"
                  variant="tertiary"
                  onClick={() => setExpanded((v) => !v)}
                >
                  {expanded ? t("showLess") : t("showAll")}
                </Button>
              ) : null}
            </section>
          </div>

          <section className="space-y-3">
            <h2 className="font-[family-name:var(--font-heading)] text-lg font-semibold">
              {t("whatToDo")}
            </h2>
            <div className="surface-panel p-4">
              {timelineFlat.map((a, i) => {
                const position =
                  timelineFlat.length === 1
                    ? "only"
                    : i === 0
                      ? "first"
                      : i === timelineFlat.length - 1
                        ? "last"
                        : "middle";
                return (
                  <ActionItem
                    key={a.code}
                    urgencyLabel={t(`urgency.${a.urgency}`)}
                    title={tAction(actionMessageKey(a.code))}
                    because={becauseLabel(a.because, t, tReason)}
                    position={position}
                  />
                );
              })}
            </div>
          </section>
        </div>

        {getClientFeatures().xrayView ? (
          <XRayHouse input={input} diagnosis={diagnosis} />
        ) : null}

        <section className="space-y-3" data-testid="seismic-context">
          <h2 className="font-[family-name:var(--font-heading)] text-lg font-semibold">
            {t("context")}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <HazardBadge
              level={input.hazardLevel}
              label={tLoc("hazard.label")}
              word={tLoc(`hazard.${input.hazardLevel}`)}
              attribution={
                data.hazardAttribution ?? input.hazardSource
              }
              attributionLabel={tLoc("hazard.attribution")}
            />
            <div className="surface-raised p-3 text-sm">
              <p>
                {t("soil")}: {tLoc(`soil.${input.soil}.title`)}
                <SourceFootnote mark="[1]" source={t("footnotes.soil")} />
              </p>
              <p className="mt-1">
                {t("typology")}: {typologyLabel}
                <SourceFootnote mark="[2]" source={t("footnotes.typology")} />
              </p>
              <p className="mt-1 tabular-nums">
                {t("floors")}: {input.floors}
              </p>
              {data.city ? (
                <p className="mt-1">
                  {t("area")}: {data.city}
                </p>
              ) : null}
            </div>
          </div>
          <LocationZoneMap
            lat={data.lat}
            lng={data.lng}
            hazardLevel={input.hazardLevel}
            city={data.city}
            countryCode={data.countryCode}
          />
          <HistoricalShakingCard
            city={data.city}
            lat={data.lat}
            lng={data.lng}
            countryCode={data.countryCode}
          />
          <ZoneHistorySection lat={data.lat} lng={data.lng} />
          <RecurrenceSection
            lat={data.lat}
            lng={data.lng}
            hazardSource={input.hazardSource}
          />
          <TsunamiSectionView
            lat={data.lat}
            lng={data.lng}
            countryCode={data.countryCode}
          />
        </section>

        <ScenarioImpactSection
          lat={data.lat}
          lng={data.lng}
          level={diagnosis.level}
          reasonCodes={diagnosis.reasons.map((r) => r.code)}
          city={data.city}
          countryCode={data.countryCode}
        />

        <section className="space-y-2" data-testid="data-methods">
          <h2 className="font-[family-name:var(--font-heading)] text-lg font-semibold">
            {t("dataMethods")}
          </h2>
          <ul className="list-disc space-y-1 pl-5 text-sm text-[var(--color-ink-muted)]">
            <li>
              {t("footnotes.hazard", {
                source: data.hazardAttribution ?? input.hazardSource,
              })}
            </li>
            <li>{t("footnotes.catalog")}</li>
            <li>{t("footnotes.config", { version: diagnosis.configVersion })}</li>
          </ul>
          <SafetyGuarantees />
        </section>

        <div className="hidden flex-wrap gap-3 md:flex">
          <Button type="button" onClick={openShare} disabled={creating}>
            {t("shareReport")}
          </Button>
          {showFindPro ? (
            <Link
              href="/pros"
              className="inline-flex min-h-[var(--touch-min)] items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-line)] bg-[var(--color-paper-raised)] px-4 font-semibold shadow-[var(--shadow-1)]"
            >
              {t("findPro")}
            </Link>
          ) : null}
          <Link
            href="/home"
            className="inline-flex min-h-[var(--touch-min)] items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-line)] px-4 font-semibold"
          >
            {t("monitor")}
          </Link>
        </div>

        <Disclaimer>{t("disclaimer")}</Disclaimer>
      </PageTransition>

      {/* Sticky mobile actions */}
      <div className="fixed bottom-[var(--bottom-nav-h)] left-0 right-0 z-30 border-t border-[var(--color-line)] bg-[var(--color-paper-raised)]/95 px-3 py-2 shadow-[var(--shadow-2)] backdrop-blur md:hidden">
        <div className="mx-auto flex max-w-[var(--content-max)] gap-2">
          <Button
            type="button"
            className="min-h-[var(--touch-min)] flex-1 gap-2"
            onClick={openShare}
            disabled={creating}
          >
            <Share2 size={18} strokeWidth={1.75} aria-hidden />
            {t("shareReport")}
          </Button>
          {showFindPro ? (
            <Link
              href="/pros"
              className="inline-flex min-h-[var(--touch-min)] flex-1 items-center justify-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-line)] bg-[var(--color-paper)] px-3 text-sm font-semibold"
            >
              <UserSearch size={18} strokeWidth={1.75} aria-hidden />
              {t("findPro")}
            </Link>
          ) : (
            <Link
              href="/home"
              className="inline-flex min-h-[var(--touch-min)] flex-1 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-line)] bg-[var(--color-paper)] px-3 text-sm font-semibold"
            >
              {t("monitor")}
            </Link>
          )}
        </div>
      </div>

      <ShareSheet
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        shareUrl={shareUrl}
        pdfUrl={
          shareUrl
            ? `/api/report/${encodeURIComponent(shareUrl.split("/").pop()!)}/pdf`
            : "#"
        }
        whatsappText={t("share.whatsappMessage", { url: shareUrl })}
      />
      <Toast
        open={shareError}
        message={tErrors("shareUnavailable")}
        onClose={() => setShareError(false)}
      />
    </AppShell>
  );
}
