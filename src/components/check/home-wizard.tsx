"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { ChoiceCardGroup, type ChoiceOption } from "@/components/ui/choice-card";
import { CheckStepHeader } from "@/components/check/check-step-header";
import { Stepper } from "@/components/ui/stepper";
import { Disclaimer } from "@/components/ui/disclaimer";
import { Toast } from "@/components/ui/toast";
import { Link, useRouter } from "@/i18n/navigation";
import {
  HOME_QUESTIONS,
  applyQuestionDefault,
  fillHomeDefaults,
  isHomeComplete,
  missingRequiredQuestions,
  visibleQuestions,
  type HomeAnswers,
  type QuestionDef,
  type QuestionId,
} from "@/components/check/flow";
import {
  createDebouncedHomeSaver,
  loadHomeDraft,
  saveHomeDraft,
} from "@/lib/check/home-draft";
import {
  createDebouncedRemoteSaver,
  hydrateDraft,
} from "@/lib/data/draft-sync";
import { SyncBanner } from "@/components/check/sync-banner";
import type { AgeBand, Typology, YesNoUnknown } from "@/domain/types";
import {
  IllAdjacent,
  IllAdobe,
  IllAge,
  IllAddedFloors,
  IllConfined,
  IllDeterioration,
  IllHeavyRoof,
  IllIrregular,
  IllLightFrame,
  IllNo,
  IllNoPlans,
  IllOpenGround,
  IllPreviousDamage,
  IllRcFrame,
  IllThinColumns,
  IllUnknown,
  IllUnreinforced,
  IllYes,
} from "@/components/check/illustrations";
import { HomePhotoHelp } from "@/components/check/home-photo-help";

function emptyAnswers(): HomeAnswers {
  return { modifiers: {} };
}

/** UI "has plans?" maps to modifier no_plans_or_permit (yes = lacks plans). */
function toModifierAnswer(
  questionId: QuestionId,
  uiValue: YesNoUnknown,
): YesNoUnknown {
  if (questionId !== "no_plans_or_permit") return uiValue;
  if (uiValue === "yes") return "no";
  if (uiValue === "no") return "yes";
  return "unknown";
}

function fromModifierAnswer(
  questionId: QuestionId,
  stored?: YesNoUnknown,
): YesNoUnknown | undefined {
  if (!stored) return undefined;
  if (questionId !== "no_plans_or_permit") return stored;
  if (stored === "yes") return "no";
  if (stored === "no") return "yes";
  return "unknown";
}

const AUTO_ADVANCE_MS = 280;
const NAV_WATCHDOG_MS = 8000;

export function HomeWizard() {
  const t = useTranslations("check");
  const tHome = useTranslations("check.home");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const [, startTransition] = useTransition();
  const saveDebounced = useMemo(() => createDebouncedHomeSaver(500), []);
  const saveRemote = useMemo(() => createDebouncedRemoteSaver(800), []);

  const [answers, setAnswers] = useState<HomeAnswers>(emptyAnswers);
  const [questionId, setQuestionId] = useState<QuestionId>("typology");
  const [hydrated, setHydrated] = useState(false);
  const [navigating, setNavigating] = useState(false);
  const [undoOpen, setUndoOpen] = useState(false);
  const [undoQuestionId, setUndoQuestionId] = useState<QuestionId | null>(
    null,
  );
  const [alertMsg, setAlertMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const advanceTimer = useRef<number | null>(null);
  const navWatchdog = useRef<number | null>(null);
  /** Avoid stale closures when advancing right after a selection. */
  const answersRef = useRef(answers);
  answersRef.current = answers;

  useEffect(() => {
    return () => {
      if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
      if (navWatchdog.current) window.clearTimeout(navWatchdog.current);
    };
  }, []);

  useEffect(() => {
    const draft = loadHomeDraft();
    if (draft) {
      setAnswers(draft.answers);
      setQuestionId(draft.currentQuestionId);
    }
    void hydrateDraft().then(() => {
      const remote = loadHomeDraft();
      if (remote) {
        setAnswers(remote.answers);
        setQuestionId(remote.currentQuestionId);
      }
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveDebounced({
      answers,
      currentQuestionId: questionId,
      updatedAt: new Date().toISOString(),
    });
    saveRemote({
      currentStep: "home",
      home: answers,
      currentQuestionId: questionId,
      typology: answers.typology,
      floors: answers.floors,
    });
  }, [answers, questionId, hydrated, saveDebounced, saveRemote]);

  const visible = visibleQuestions(answers);
  const index = Math.max(
    0,
    visible.findIndex((q) => q.id === questionId),
  );
  const current: QuestionDef = visible[index] ?? HOME_QUESTIONS[0];

  function goTo(id: QuestionId) {
    setQuestionId(id);
  }

  function beginNavigate(path: "/check/cracks" | "/check/location") {
    if (navigating) return;
    setNavigating(true);
    if (navWatchdog.current) window.clearTimeout(navWatchdog.current);
    navWatchdog.current = window.setTimeout(() => {
      setNavigating(false);
      navWatchdog.current = null;
    }, NAV_WATCHDOG_MS);
    startTransition(() => {
      router.push(path);
    });
  }

  function goNext(fromAnswers?: HomeAnswers) {
    if (navigating) return;
    const snapshot = fromAnswers ?? answersRef.current;
    const list = visibleQuestions(snapshot);
    const i = list.findIndex((q) => q.id === current.id);
    if (i >= 0 && i < list.length - 1) {
      goTo(list[i + 1].id);
      return;
    }
    // Last visible question — never stall: fill defaults then leave.
    const complete = isHomeComplete(snapshot)
      ? snapshot
      : fillHomeDefaults(snapshot);
    if (complete !== snapshot) {
      setAnswers(complete);
      answersRef.current = complete;
      setAlertMsg(tHome("filledDefaultsAlert"));
    }
    saveHomeDraft({
      answers: complete,
      currentQuestionId: "ageBand",
      updatedAt: new Date().toISOString(),
    });
    beginNavigate("/check/cracks");
  }

  function scheduleAdvance(from: HomeAnswers, fromQuestion: QuestionId) {
    if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
    setUndoQuestionId(fromQuestion);
    setUndoOpen(true);
    advanceTimer.current = window.setTimeout(() => {
      goNext(from);
      advanceTimer.current = null;
    }, AUTO_ADVANCE_MS);
  }

  function undoAutoAdvance() {
    if (advanceTimer.current) {
      window.clearTimeout(advanceTimer.current);
      advanceTimer.current = null;
    }
    if (undoQuestionId) goTo(undoQuestionId);
    setUndoOpen(false);
    setUndoQuestionId(null);
  }

  function applyChoiceAndMaybeAdvance(value: string) {
    setAlertMsg(null);
    if (current.id === "typology") {
      const typology = value as Typology;
      const next: HomeAnswers = { ...answersRef.current, typology };
      const rest = { ...answersRef.current.modifiers };
      if (typology !== "confined_masonry" && typology !== "rc_frame_infill") {
        delete rest.thin_columns;
        delete rest.short_columns;
      }
      if (typology !== "adobe" && typology !== "unreinforced_masonry") {
        delete rest.hollow_poor_masonry;
      }
      next.modifiers = rest;
      setAnswers(next);
      answersRef.current = next;
      // Stay on typology until user taps Next (list of visibles may change).
      return;
    }
    if (current.id === "ageBand") {
      const next: HomeAnswers = {
        ...answersRef.current,
        ageBand: value as AgeBand,
      };
      setAnswers(next);
      answersRef.current = next;
      scheduleAdvance(next, current.id);
      return;
    }
    const q = HOME_QUESTIONS.find((x) => x.id === current.id);
    if (!q?.modifierId) return;
    const mapped = toModifierAnswer(current.id, value as YesNoUnknown);
    const next: HomeAnswers = {
      ...answersRef.current,
      modifiers: {
        ...answersRef.current.modifiers,
        [q.modifierId]: mapped,
      },
    };
    setAnswers(next);
    answersRef.current = next;
    scheduleAdvance(next, current.id);
  }

  function goBack() {
    if (navigating) return;
    const list = visibleQuestions(answers);
    const i = list.findIndex((q) => q.id === current.id);
    if (i > 0) {
      goTo(list[i - 1].id);
      return;
    }
    beginNavigate("/check/location");
  }

  function setFloorsAndClear(value: number) {
    setAlertMsg(null);
    setAnswers((prev) => {
      const floors = Math.min(5, Math.max(1, value)) as 1 | 2 | 3 | 4 | 5;
      const rest = { ...prev.modifiers };
      if (floors < 2) delete rest.overhanging_upper_floors;
      const next = { ...prev, floors, modifiers: rest };
      answersRef.current = next;
      return next;
    });
  }

  function applySuggestion(partial: {
    typology?: Typology;
    openGroundFloor?: YesNoUnknown;
  }) {
    setAnswers((prev) => {
      const next = { ...prev, modifiers: { ...prev.modifiers } };
      if (partial.typology) next.typology = partial.typology;
      if (partial.openGroundFloor) {
        next.modifiers.open_ground_floor = partial.openGroundFloor;
      }
      answersRef.current = next;
      return next;
    });
  }

  function advanceFromNextButton() {
    if (navigating) return;
    if (advanceTimer.current) {
      window.clearTimeout(advanceTimer.current);
      advanceTimer.current = null;
    }
    setUndoOpen(false);

    let snapshot = answersRef.current;
    const answered =
      current.id === "typology"
        ? Boolean(snapshot.typology)
        : current.id === "floors"
          ? Boolean(snapshot.floors)
          : current.id === "ageBand"
            ? Boolean(snapshot.ageBand)
            : current.modifierId
              ? Boolean(snapshot.modifiers[current.modifierId])
              : true;

    if (!answered) {
      snapshot = applyQuestionDefault(snapshot, current);
      setAnswers(snapshot);
      answersRef.current = snapshot;
      setAlertMsg(tHome("skippedDefaultAlert"));
    }

    goNext(snapshot);
  }

  function skipRemaining() {
    if (navigating) return;
    if (advanceTimer.current) {
      window.clearTimeout(advanceTimer.current);
      advanceTimer.current = null;
    }
    setUndoOpen(false);
    const filled = fillHomeDefaults(answersRef.current);
    setAnswers(filled);
    answersRef.current = filled;
    setAlertMsg(tHome("filledDefaultsAlert"));
    saveHomeDraft({
      answers: filled,
      currentQuestionId: "ageBand",
      updatedAt: new Date().toISOString(),
    });
    beginNavigate("/check/cracks");
  }

  const options: ChoiceOption[] = useMemo(() => {
    if (current.kind !== "choice") return [];
    if (current.id === "typology") {
      const keys: Typology[] = [
        "adobe",
        "unreinforced_masonry",
        "confined_masonry",
        "rc_frame_infill",
        "light_frame",
        "unknown",
      ];
      const ill = {
        adobe: IllAdobe,
        unreinforced_masonry: IllUnreinforced,
        confined_masonry: IllConfined,
        rc_frame_infill: IllRcFrame,
        light_frame: IllLightFrame,
        unknown: IllUnknown,
      } as const;
      return keys.map((value) => {
        const Ill = ill[value];
        const title = tHome(`questions.typology.options.${value}.title`);
        return {
          value,
          title,
          hint: tHome(`questions.typology.options.${value}.hint`),
          illustration: <Ill title={title} />,
        };
      });
    }
    if (current.id === "ageBand") {
      const keys: AgeBand[] = ["lt10", "10to25", "25to40", "gt40", "unknown"];
      return keys.map((value) => {
        const title = tHome(`questions.ageBand.options.${value}.title`);
        return {
          value,
          title,
          hint: tHome(`questions.ageBand.options.${value}.hint`),
          illustration: <IllAge title={title} />,
        };
      });
    }

    const modIll: Record<string, typeof IllYes> = {
      added_floors_no_engineer: IllAddedFloors,
      open_ground_floor: IllOpenGround,
      thin_columns: IllThinColumns,
      irregular_shape: IllIrregular,
      heavy_roof_or_tank: IllHeavyRoof,
      adjacent_different_height: IllAdjacent,
      deterioration: IllDeterioration,
      previous_damage_unrepaired: IllPreviousDamage,
      no_plans_or_permit: IllNoPlans,
    };
    const IllMain = modIll[current.id] ?? IllYes;
    const keys: YesNoUnknown[] = ["yes", "no", "unknown"];
    return keys.map((value) => {
      const title = tHome(`questions.${current.copyKey}.options.${value}.title`);
      const Ill =
        value === "yes" ? IllMain : value === "no" ? IllNo : IllUnknown;
      return {
        value,
        title,
        hint: tHome(`questions.${current.copyKey}.options.${value}.hint`),
        illustration: <Ill title={title} />,
      };
    });
  }, [current, tHome]);

  const selectedValue = (() => {
    if (current.id === "typology") return answers.typology;
    if (current.id === "ageBand") return answers.ageBand;
    if (current.modifierId) {
      return fromModifierAnswer(
        current.id,
        answers.modifiers[current.modifierId],
      );
    }
    return undefined;
  })();

  const remainingMissing = missingRequiredQuestions(answers).length;

  return (
    <AppShell showNav={false}>
      <div className="mx-auto flex max-w-[var(--wizard-max)] flex-col gap-6">
        <SyncBanner />
        <CheckStepHeader
          current={2}
          label={t("stepLabel")}
          estimateLabel={t("estimate")}
        />

        <Disclaimer>
          {tHome("preNotice")}{" "}
          <Link href="/" className="underline">
            {tHome("whatThisIs")}
          </Link>
        </Disclaimer>

        {alertMsg ? (
          <p
            className="rounded-[var(--radius-md)] border border-[var(--color-level-amber)]/40 bg-[var(--color-level-amber-bg)] px-3 py-2 text-sm text-[var(--color-level-amber)]"
            role="alert"
          >
            {alertMsg}
          </p>
        ) : null}

        <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-[var(--color-ink)]">
          {tHome(`questions.${current.copyKey}.prompt`)}
        </h1>

        {current.kind === "stepper" ? (
          <div className="space-y-3">
            <p className="text-sm text-[var(--color-ink-muted)]">
              {tHome("questions.floors.hint")}
            </p>
            <Stepper
              value={answers.floors ?? 1}
              onChange={setFloorsAndClear}
              label={tHome("floorsLabel")}
              decreaseLabel={tCommon("actions.back")}
              increaseLabel={tCommon("actions.next")}
            />
          </div>
        ) : (
          <ChoiceCardGroup
            name={current.id}
            legend={tHome(`questions.${current.copyKey}.prompt`)}
            legendClassName="sr-only"
            options={options}
            value={selectedValue}
            onChange={applyChoiceAndMaybeAdvance}
          />
        )}

        {current.id === "ageBand" ? (
          <Button
            type="button"
            variant="tertiary"
            disabled={navigating}
            onClick={() => {
              const next: HomeAnswers = {
                ...answersRef.current,
                ageBand: "unknown",
              };
              setAnswers(next);
              answersRef.current = next;
              goNext(next);
            }}
          >
            {tHome("questions.ageBand.skip")}
          </Button>
        ) : null}

        {remainingMissing > 0 ? (
          <Button
            type="button"
            variant="tertiary"
            disabled={navigating}
            onClick={skipRemaining}
          >
            {tHome("skipRest")}
          </Button>
        ) : null}

        {current.photoHelp ? (
          <HomePhotoHelp
            questionId={current.id}
            fileInputRef={fileInputRef}
            onSuggest={applySuggestion}
          />
        ) : null}

        {navigating ? (
          <p className="text-sm text-[var(--color-ink-muted)]" role="status">
            {tCommon("loading")}
          </p>
        ) : null}

        <div className="sticky bottom-0 flex gap-3 bg-[var(--color-paper)] py-3">
          <Button
            type="button"
            variant="secondary"
            className="flex-1"
            disabled={navigating}
            onClick={goBack}
          >
            {tCommon("actions.back")}
          </Button>
          <Button
            type="button"
            className="flex-1"
            disabled={navigating}
            onClick={advanceFromNextButton}
          >
            {tHome("next")}
          </Button>
        </div>
      </div>
      <Toast
        open={undoOpen}
        message={tCommon("autoAdvanced")}
        actionLabel={tCommon("actions.undo")}
        onAction={undoAutoAdvance}
        onClose={() => setUndoOpen(false)}
        durationMs={3500}
      />
    </AppShell>
  );
}
