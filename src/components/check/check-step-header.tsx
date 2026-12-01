import { ProgressSteps } from "@/components/ui/progress-steps";

type CheckStepHeaderProps = {
  current: number;
  total?: number;
  label: string;
  estimateLabel?: string;
  title?: string;
};

/** Sticky segmented progress for the check wizard (desktop + mobile). */
export function CheckStepHeader({
  current,
  total = 5,
  label,
  estimateLabel,
  title,
}: CheckStepHeaderProps) {
  return (
    <header className="sticky top-[var(--header-h)] z-30 -mx-4 mb-6 border-b border-[var(--color-line)] bg-[var(--color-paper)]/95 px-4 py-3 shadow-[var(--shadow-1)] backdrop-blur-md">
      {title ? (
        <h1 className="mb-2 font-[family-name:var(--font-heading)] text-lg font-semibold text-[var(--color-ink)]">
          {title}
        </h1>
      ) : null}
      <ProgressSteps
        current={current}
        total={total}
        label={label}
        estimateLabel={estimateLabel}
      />
    </header>
  );
}
