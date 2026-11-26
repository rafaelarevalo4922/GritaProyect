import type { SVGProps } from "react";

type MascotProps = SVGProps<SVGSVGElement> & {
  title?: string;
};

/**
 * "Grietín" — friendly ghost peeking through a crack.
 * Use only on loading/empty/landing — never on red results.
 */
export function Mascot({ title = "Grietín", className, ...props }: MascotProps) {
  return (
    <svg
      viewBox="0 0 96 96"
      role="img"
      aria-label={title}
      className={className}
      {...props}
    >
      <title>{title}</title>
      <path
        d="M18 70 C28 40, 40 22, 48 20 C56 22, 68 40, 78 70"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <ellipse cx="48" cy="52" rx="18" ry="22" fill="var(--color-paper-raised)" stroke="currentColor" strokeWidth="2" />
      <circle cx="42" cy="48" r="2.5" fill="currentColor" />
      <circle cx="54" cy="48" r="2.5" fill="currentColor" />
      <path
        d="M42 58 Q48 62 54 58"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}