"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { CrackLine } from "@/components/brand/crack-line";
import { Logo } from "@/components/brand/logo";
import { Mascot } from "@/components/brand/mascot";
import { AppShell } from "@/components/layout/app-shell";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { ChoiceCardGroup } from "@/components/ui/choice-card";
import { Disclaimer } from "@/components/ui/disclaimer";
import { EmptyState } from "@/components/ui/empty-state";
import { LevelBadge } from "@/components/ui/level-badge";
import { ProgressSteps } from "@/components/ui/progress-steps";
import { Skeleton } from "@/components/ui/skeleton";
import { Stepper } from "@/components/ui/stepper";
import { Toast } from "@/components/ui/toast";
import { CountUp } from "@/components/motion/count-up";
import { CrackDraw } from "@/components/motion/crack-draw";
import {
  Home,
  ClipboardCheck,
  Map,
  HardHat,
  Share2,
  TriangleAlert,
} from "@/components/icons/lucide";

export default function DevUiPage() {
  const t = useTranslations();
  const [choice, setChoice] = useState("firm");
  const [floors, setFloors] = useState(2);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);

  return (
    <AppShell>
      <div className="mx-auto flex max-w-[var(--wizard-max)] flex-col gap-10">
        <header className="space-y-2">
          <p className="text-sm font-medium uppercase tracking-wide text-[var(--color-ink-muted)]">
            {t("dev.eyebrow")}
          </p>
          <h1 className="font-[family-name:var(--font-heading)] text-[length:var(--text-title)] font-bold">
            {t("dev.title")}
          </h1>
          <Logo className="h-10 w-40 text-[var(--color-ink)]" title={t("common.brand")} />
          <CrackDraw label={t("common.loading")} />
        </header>

        <section className="space-y-3">
          <h2 className="font-[family-name:var(--font-heading)] text-lg font-semibold">
            Surfaces & shadows
          </h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-[var(--radius-md)] bg-[var(--color-paper-sunken)] p-4 text-sm">
              paper-sunken
            </div>
            <div className="surface-raised p-4 text-sm">raised · shadow-1</div>
            <div className="surface-panel p-4 text-sm">panel · shadow-2</div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-[family-name:var(--font-heading)] text-lg font-semibold">
            Buttons
          </h2>
          <div className="flex flex-wrap gap-3">
            <Button>{t("common.actions.next")}</Button>
            <Button variant="secondary">{t("common.actions.back")}</Button>
            <Button variant="tertiary">{t("common.actions.save")}</Button>
            <Button variant="destructive">{t("common.actions.close")}</Button>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-[family-name:var(--font-heading)] text-lg font-semibold">
            Levels & icons
          </h2>
          <div className="flex flex-wrap gap-3">
            <LevelBadge level="green" label={t("result.level.green.word")} />
            <LevelBadge level="yellow" label={t("result.level.yellow.word")} />
            <LevelBadge level="red" label={t("result.level.red.word")} size="lg" />
          </div>
          <div className="flex flex-wrap gap-4 text-[var(--color-ink-muted)]">
            <Home size={22} strokeWidth={1.75} />
            <ClipboardCheck size={22} strokeWidth={1.75} />
            <Map size={22} strokeWidth={1.75} />
            <HardHat size={22} strokeWidth={1.75} />
            <Share2 size={22} strokeWidth={1.75} />
            <TriangleAlert size={22} strokeWidth={1.75} />
          </div>
          <p className="tabular-nums text-2xl font-bold">
            CountUp: <CountUp value={87} />
          </p>
        </section>

        <section className="space-y-3">
          <ProgressSteps
            current={2}
            total={5}
            label={t("check.stepLabel")}
            estimateLabel={t("check.estimate")}
          />
          <Stepper
            value={floors}
            onChange={setFloors}
            label={t("check.title")}
            decreaseLabel={t("common.actions.back")}
            increaseLabel={t("common.actions.next")}
          />
        </section>

        <ChoiceCardGroup
          name="soil"
          legend={t("check.title")}
          value={choice}
          onChange={setChoice}
          options={[
            { value: "firm", title: t("landing.viewDesignSystem") },
            { value: "slope", title: t("common.actions.seeDemo") },
            { value: "unknown", title: t("common.actions.save") },
          ]}
        />

        <section className="space-y-3">
          <CrackLine animated label={t("common.loading")} />
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={() => setSheetOpen(true)}>
              {t("map.title")}
            </Button>
            <Button variant="secondary" onClick={() => setToastOpen(true)}>
              {t("common.actions.save")}
            </Button>
          </div>
          <Skeleton className="h-16 w-full" />
          <EmptyState
            title={t("home.emptyTitle")}
            description={t("home.emptyDescription")}
            action={<Button>{t("common.actions.startCheck")}</Button>}
          />
          <Disclaimer>{t("result.disclaimer")}</Disclaimer>
          <Mascot className="mx-auto h-20 w-20 text-[var(--color-brand)]" />
        </section>
      </div>

      <BottomSheet
        open={sheetOpen}
        title={t("map.title")}
        onClose={() => setSheetOpen(false)}
        closeLabel={t("common.actions.close")}
      >
        <p className="text-[var(--color-ink-muted)]">{t("map.comingSoon")}</p>
      </BottomSheet>
      <Toast
        open={toastOpen}
        message={t("common.actions.save")}
        onClose={() => setToastOpen(false)}
      />
    </AppShell>
  );
}
