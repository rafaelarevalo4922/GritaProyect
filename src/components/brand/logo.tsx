import type { SVGProps } from "react";

type LogoProps = SVGProps<SVGSVGElement> & {
  title?: string;
};

/** Wordmark + crack-line motif. */
export function Logo({ title = "Grieta", className, ...props }: LogoProps) {
  return (
    <svg
      viewBox="0 0 140 32"
      role="img"
      aria-label={title}
      className={className}
      {...props}
    >
      <title>{title}</title>
      <path
        d="M4 18 C10 10, 14 26, 20 14 C24 6, 28 22, 34 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <text
        x="42"
        y="22"
        fill="currentColor"
        fontFamily="var(--font-heading), sans-serif"
        fontSize="18"
        fontWeight="700"
        letterSpacing="-0.02em"
      >
        Grieta
      </text>
    </svg>
  );
}
