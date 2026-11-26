import type { ReactNode } from "react";
import { Mascot } from "@/components/brand/mascot";

type EmptyStateProps = {
  title: string;
  description?: string;
  action?: ReactNode;
  showMascot?: boolean;
};

export function EmptyState({
  title,
  description,
  action,
  showMascot = true,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-4 px-4 py-10 text-center">
      {showMascot ? (
        <Mascot className="h-24 w-24 text-[var(--color-brand)]" />
      ) : null}
      <h2 className="font-[family-name:var(--font-heading)] text-xl font-semibold text-[var(--color-ink)]">
        {title}
      </h2>
      {description ? (
        <p className="max-w-sm text-[var(--color-ink-muted)]">{description}</p>
      ) : null}
      {action}
    </div>
  );
}
