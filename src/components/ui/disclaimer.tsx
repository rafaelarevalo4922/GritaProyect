import type { ReactNode } from "react";

type DisclaimerProps = {
  children: ReactNode;
  className?: string;
};

/** Always-visible legal/safety disclaimer block. */
export function Disclaimer({ children, className = "" }: DisclaimerProps) {
  return (
    <aside
      className={[
        "rounded-[var(--radius-md)] border border-[var(--color-concrete-300)] bg-[var(--color-concrete-100)] p-4 text-sm leading-relaxed text-[var(--color-ink-muted)]",
        className,
      ].join(" ")}
      role="note"
    >
      {children}
    </aside>
  );
}