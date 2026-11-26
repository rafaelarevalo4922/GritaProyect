"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { ChoiceCardGroup } from "@/components/ui/choice-card";
import { CheckStepHeader } from "@/components/check/check-step-header";
import {
  loadCracksDraft,
  saveCracksDraft,
  type CrackDraftFinding,
} from "@/lib/check/cracks-draft";
import { loadHomeDraft } from "@/lib/check/home-draft";
import { loadLocationDraft } from "@/lib/check/draft-store";
import { getStoredAssessmentId } from "@/lib/data/draft-sync";
import type {
  AssessmentInput,
  Element,
  ModifierId,
  Pattern,
  WidthBand,
  YesNoUnknown,
} from "@/domain/types";
import { ALL_MODIFIERS } from "@/domain/modifiers";
import { CardMeasure } from "@/components/check/card-measure";
import {
  visibleQuestions,
  type HomeAnswers,
} from "@/components/check/flow";
import { Link, useRouter } from "@/i18n/navigation";



const ELEMENTS: Element[] = [
  "load_bearing_wall",
  "partition_wall",
  "column",
  "beam",
  "slab_ceiling",
  "foundation_base",
  "plaster_only",
  "unknown",
];
const PATTERNS: Pattern[] = [
  "diagonal",
  "x_shape",
  "horizontal",
  "vertical",
  "stair_step",
  "map_pattern",
  "unknown",
];
const WIDTHS: WidthBand[] = [
  "hairline",
  "fine",
  "wide",
  "very_wide",
  "unknown",
];

/**
 * Unasked modifiers must be "no", not "unknown".
 * Otherwise hidden questions (e.g. short_columns for adobe) inflate risk
 * and show a false "answer unknowns" confidence tip at 100%.
 */
function answersForScore(home: HomeAnswers | undefined): Record<
  ModifierId,
  YesNoUnknown
> {
  const base = Object.fromEntries(
    ALL_MODIFIERS.map((id) => [id, "no"]),
  ) as Record<ModifierId, YesNoUnknown>;
  if (!home) return base;
  for (const q of visibleQuestions(home)) {
    if (!q.modifierId) continue;
    base[q.modifierId] = home.modifiers[q.modifierId] ?? "unknown";
  }
  return base;
}

export function ConfirmStep() {
  const t = useTranslations("check");
  const tC = useTranslations("check.confirm");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const [findings, setFindings] = useState<CrackDraftFinding[]>([]);
  const [index, setIndex] = useState(0);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const draft = loadCracksDraft();
    if (draft?.findings) {
      setFindings(
        draft.findings.map((f) => ({
          ...f,
          confirmed:
            f.confirmed ??
            (f.suggestion
              ? {
                  element: f.suggestion.element,
                  pattern: f.suggestion.pattern,
                  width: f.suggestion.width,
                  growing: false,
                }
              : {
                  element: "unknown",
                  pattern: "unknown",
                  width: "unknown",
                  growing: false,
                }),
        })),
      );
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveCracksDraft({
      findings,
      noCracks: findings.length === 0,
      updatedAt: new Date().toISOString(),
    });
  }, [findings, hydrated]);

  const current = findings[index];

  function updateConfirmed(
    patch: Partial<NonNullable<CrackDraftFinding["confirmed"]>>,
  ) {
    setFindings((prev) =>
      prev.map((f, i) =>
        i === index
          ? {
              ...f,
              confirmed: {
                element: f.confirmed?.element ?? "unknown",
                pattern: f.confirmed?.pattern ?? "unknown",
                width: f.confirmed?.width ?? "unknown",
                growing: f.confirmed?.growing ?? false,
                ...patch,
              },
            }
          : f,
      ),
    );
  }

  async function seeResult() {
    const home = loadHomeDraft();
    const location = loadLocationDraft();

    const homeAnswers: HomeAnswers = home?.answers ?? { modifiers: {} };
    const answers = answersForScore(homeAnswers);

    const input: AssessmentInput = {
      hazardLevel: (location?.hazardLevel as 1 | 2 | 3 | 4) ?? 4,
      hazardSource:
        (location?.hazardSource as AssessmentInput["hazardSource"]) ??
        "conservative_default",
      soil: location?.soil ?? "unknown",
      typology: homeAnswers.typology ?? "unknown",
      floors: homeAnswers.floors ?? 1,
      answers,
      ageBand: homeAnswers.ageBand ?? "unknown",
      cracks: findings.map((f) => ({
        id: f.id,
        element: f.confirmed!.element,
        pattern: f.confirmed!.pattern,
        width: f.confirmed!.width,
        growing: f.confirmed!.growing,
      })),
    };

    const res = await fetch("/api/assessments/score", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...input,
        assessmentId: getStoredAssessmentId() ?? undefined,
      }),
    });
    const json = (await res.json()) as {
      ok: boolean;
      diagnosis?: unknown;
    };
    if (!json.ok || !json.diagnosis) return;

    const stored = {
      input,
      diagnosis: json.diagnosis,
      city: location?.city,
      countryCode: location?.countryCode,
      hazardAttribution: location?.hazardAttribution,
      lat: location?.lat,
      lng: location?.lng,
    };
    sessionStorage.setItem("grieta.lastDiagnosis", JSON.stringify(stored));
    sessionStorage.removeItem("grieta.isDemo");
    const { saveCompletedResult } = await import("@/lib/home/result-history");
    const saved = saveCompletedResult({
      data: stored as import("@/components/result/result-view").StoredDiagnosis,
    });
    router.push(`/result/${saved.id}`);
  }

  if (hydrated && findings.length === 0) {
    return (
      <AppShell showNav={false}>
        <div className="mx-auto max-w-[var(--wizard-max)] space-y-6">
          <CheckStepHeader current={4} label={t("stepLabel")} />
          <h1 className="text-2xl font-bold">{tC("title")}</h1>
          <p className="text-[var(--color-ink-muted)]">{tC("none")}</p>
          <Button onClick={seeResult}>{tC("seeResult")}</Button>
        </div>
      </AppShell>
    );
  }

  if (!current?.confirmed) {
    return (
      <AppShell showNav={false}>
        <p className="p-6 text-[var(--color-ink-muted)]">{tCommon("loading")}</p>
      </AppShell>
    );
  }

  return (
    <AppShell showNav={false}>
      <div className="mx-auto flex max-w-[var(--wizard-max)] flex-col gap-6">
        <CheckStepHeader current={4} label={t("stepLabel")} />
        <h1 className="text-2xl font-bold">{tC("title")}</h1>
        <p className="text-sm text-[var(--color-ink-muted)]">
          {tC("summary", { count: findings.length, current: index + 1 })}
        </p>

        {current.previewUrl ? (
          <CardMeasure
            imageUrl={current.previewUrl}
            imageWidth={1200}
            imageHeight={900}
            onMeasured={({ band }) => updateConfirmed({ width: band })}
          />
        ) : null}

        <ChoiceCardGroup
          name="element"
          legend={tC("elementPrompt")}
          value={current.confirmed.element}
          onChange={(v) => updateConfirmed({ element: v as Element })}
          options={ELEMENTS.map((value) => ({
            value,
            title: tC(`element.${value}`),
          }))}
        />
        <ChoiceCardGroup
          name="pattern"
          legend={tC("patternPrompt")}
          value={current.confirmed.pattern}
          onChange={(v) => updateConfirmed({ pattern: v as Pattern })}
          options={PATTERNS.map((value) => ({
            value,
            title: tC(`pattern.${value}`),
          }))}
        />
        <ChoiceCardGroup
          name="width"
          legend={tC("widthPrompt")}
          value={current.confirmed.width}
          onChange={(v) => updateConfirmed({ width: v as WidthBand })}
          options={WIDTHS.map((value) => ({
            value,
            title: tC(`width.${value}`),
          }))}
        />
        <ChoiceCardGroup
          name="growing"
          legend={tC("growingPrompt")}
          value={current.confirmed.growing ? "yes" : "no"}
          onChange={(v) => updateConfirmed({ growing: v === "yes" })}
          options={[
            { value: "yes", title: tC("growingYes") },
            { value: "no", title: tC("growingNo") },
          ]}
        />

        <div className="sticky bottom-0 flex gap-3 bg-[var(--color-paper)] py-3">
          <Link
            href="/check/cracks"
            className="inline-flex min-h-[var(--touch-min)] flex-1 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-concrete-300)] px-4 font-semibold"
          >
            {tCommon("actions.back")}
          </Link>
          {index < findings.length - 1 ? (
            <Button className="flex-1" onClick={() => setIndex((i) => i + 1)}>
              {tCommon("actions.next")}
            </Button>
          ) : (
            <Button className="flex-1" onClick={seeResult}>
              {tC("seeResult")}
            </Button>
          )}
        </div>
      </div>
    </AppShell>
  );
}
