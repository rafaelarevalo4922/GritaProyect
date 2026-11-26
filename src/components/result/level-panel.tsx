"use client";

import { LevelBadge } from "@/components/ui/level-badge";
import { RiskGauge } from "@/components/result/risk-gauge";
import { ConfidenceChip } from "@/components/result/confidence-chip";
import { CrackDraw } from "@/components/motion/crack-draw";
import type { Diagnosis, Level } from "@/domain/types";

const PANEL: Record<
  Level,
  { bg: string; line: string; ink: string }
> = {
  green: {
    bg: "var(--color-level-green-bg)",
    line: "var(--color-level-green-line)",
    ink: "var(--color-level-green)",
  },
  yellow: {
    bg: "var(--color-level-amber-bg)",
    line: "var(--color-level-amber-line)",
    ink: "var(--color-level-amber)",
  },
  red: {
    bg: "var(--color-level-red-bg)",
    line: "var(--color-level-red-line)",
    ink: "var(--color-level-red)",
  },
};

type LevelPanelProps = {
  diagnosis: Diagnosis;
  levelWord: string;
  summary: string;
  riskLabel: string;
  riskFootnote: string;
  storyCrackLabel: string;
  noPrediction: string;
};

/** Video-hero level panel: tint, edge stripe, badge, gauge, confidence. */
export function LevelPanel({
  diagnosis,
  levelWord,
  summary,
  riskLabel,
  riskFootnote,
  storyCrackLabel,
  noPrediction,
}: LevelPanelProps) {
  const theme = PANEL[diagnosis.level];

  return (
    <section
      className="relative overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-line)] shadow-[var(--shadow-2)]"
      style={{ background: theme.bg }}
      aria-labelledby="result-level-title"
    >
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 w-1.5"
        style={{ background: theme.line }}
      />
      <div className="grid gap-6 p-5 pl-6 md:grid-cols-[1fr_auto] md:items-center md:p-8 md:pl-9">
        <div className="space-y-3">
          <LevelBadge
            level={diagnosis.level}
            label={levelWord}
            size="lg"
          />
          <h1
            id="result-level-title"
            className="font-[family-name:var(--font-heading)] text-[length:var(--text-title)] font-bold leading-[var(--leading-tight)] text-[var(--color-ink)]"
          >
            {summary}
          </h1>
          <CrackDraw className="max-w-xs" label={storyCrackLabel} />
          <p className="text-sm text-[var(--color-ink-muted)]">{noPrediction}</p>
          {diagnosis.confidence ? (
            <ConfidenceChip confidence={diagnosis.confidence} compact />
          ) : null}
        </div>
        <RiskGauge
          value={diagnosis.riskIndex}
          level={diagnosis.level}
          label={riskLabel}
          footnote={riskFootnote}
        />
      </div>
    </section>
  );
}
