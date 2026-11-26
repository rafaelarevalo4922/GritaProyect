import type { ReactNode, SVGProps } from "react";

type IllProps = SVGProps<SVGSVGElement> & { title: string };

function Base({ title, children, className, ...props }: IllProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 96 72"
      role="img"
      aria-label={title}
      className={["h-14 w-full text-[var(--color-ink)]", className].join(" ")}
      {...props}
    >
      <title>{title}</title>
      {children}
    </svg>
  );
}

const stroke = {
  fill: "none" as const,
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export function IllAdobe(props: IllProps) {
  return (
    <Base {...props}>
      <rect x="18" y="24" width="60" height="36" {...stroke} />
      <path d="M18 24 L48 10 L78 24" {...stroke} />
      <path d="M30 40 h12 M54 40 h12 M30 50 h12" {...stroke} />
    </Base>
  );
}

export function IllUnreinforced(props: IllProps) {
  return (
    <Base {...props}>
      <rect x="20" y="18" width="56" height="42" {...stroke} />
      <path d="M20 32 h56 M20 46 h56 M34 18 v42 M54 18 v42" {...stroke} />
    </Base>
  );
}

export function IllConfined(props: IllProps) {
  return (
    <Base {...props}>
      <rect x="18" y="16" width="60" height="44" {...stroke} />
      <rect x="22" y="20" width="8" height="36" {...stroke} />
      <rect x="66" y="20" width="8" height="36" {...stroke} />
      <path d="M30 34 h36 M30 48 h36" {...stroke} />
    </Base>
  );
}

export function IllRcFrame(props: IllProps) {
  return (
    <Base {...props}>
      <path d="M22 60 V20 H74 V60" {...stroke} />
      <path d="M22 36 H74 M38 20 V60 M58 20 V60" {...stroke} />
      <rect x="42" y="40" width="12" height="20" {...stroke} />
    </Base>
  );
}

export function IllLightFrame(props: IllProps) {
  return (
    <Base {...props}>
      <path d="M16 52 L48 16 L80 52" {...stroke} />
      <rect x="28" y="36" width="40" height="24" {...stroke} />
      <path d="M40 60 V44 H56 V60" {...stroke} />
    </Base>
  );
}

export function IllUnknown(props: IllProps) {
  return (
    <Base {...props}>
      <rect x="24" y="20" width="48" height="36" {...stroke} strokeDasharray="4 3" />
      <text x="48" y="44" textAnchor="middle" fontSize="18" fill="currentColor">
        ?
      </text>
    </Base>
  );
}

export function IllAddedFloors(props: IllProps) {
  return (
    <Base {...props}>
      <rect x="22" y="36" width="52" height="24" {...stroke} />
      <rect x="26" y="16" width="44" height="20" {...stroke} strokeDasharray="4 3" />
      <path d="M48 16 v20" {...stroke} />
    </Base>
  );
}

export function IllOpenGround(props: IllProps) {
  return (
    <Base {...props}>
      <path d="M18 28 H78 V60 H18 Z" {...stroke} />
      <path d="M26 60 V40 H42 V60 M54 60 V40 H70 V60" {...stroke} />
      <rect x="22" y="16" width="52" height="12" {...stroke} />
    </Base>
  );
}

export function IllThinColumns(props: IllProps) {
  return (
    <Base {...props}>
      <path d="M28 58 V18 M36 58 V18" {...stroke} />
      <path d="M60 58 V18 M76 58 V18" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <path d="M20 18 H84" {...stroke} />
    </Base>
  );
}

export function IllIrregular(props: IllProps) {
  return (
    <Base {...props}>
      <path d="M18 56 V28 H50 V40 H78 V56 Z" {...stroke} />
      <path d="M50 28 V16 H70 V40" {...stroke} />
    </Base>
  );
}

export function IllHeavyRoof(props: IllProps) {
  return (
    <Base {...props}>
      <rect x="22" y="30" width="52" height="30" {...stroke} />
      <ellipse cx="48" cy="22" rx="14" ry="10" {...stroke} />
      <path d="M48 12 V8" {...stroke} />
    </Base>
  );
}

export function IllAdjacent(props: IllProps) {
  return (
    <Base {...props}>
      <rect x="14" y="28" width="30" height="32" {...stroke} />
      <rect x="44" y="16" width="36" height="44" {...stroke} />
    </Base>
  );
}

export function IllDeterioration(props: IllProps) {
  return (
    <Base {...props}>
      <rect x="22" y="18" width="52" height="42" {...stroke} />
      <path d="M30 30 C36 40, 40 28, 48 44 C52 36, 60 48, 66 34" {...stroke} />
    </Base>
  );
}

export function IllPreviousDamage(props: IllProps) {
  return (
    <Base {...props}>
      <rect x="20" y="20" width="56" height="40" {...stroke} />
      <path d="M28 28 L44 52 M52 24 L68 48" {...stroke} />
    </Base>
  );
}

export function IllNoPlans(props: IllProps) {
  return (
    <Base {...props}>
      <rect x="30" y="14" width="36" height="48" {...stroke} />
      <path d="M38 26 h20 M38 36 h20 M38 46 h12" {...stroke} />
      <path d="M58 50 L70 58" {...stroke} />
    </Base>
  );
}

export function IllAge(props: IllProps) {
  return (
    <Base {...props}>
      <circle cx="48" cy="36" r="22" {...stroke} />
      <path d="M48 36 L48 22 M48 36 L60 36" {...stroke} />
    </Base>
  );
}

export function IllYes(props: IllProps) {
  return (
    <Base {...props}>
      <circle cx="48" cy="36" r="20" {...stroke} />
      <path d="M34 36 L44 46 L64 26" {...stroke} />
    </Base>
  );
}

export function IllNo(props: IllProps) {
  return (
    <Base {...props}>
      <circle cx="48" cy="36" r="20" {...stroke} />
      <path d="M36 24 L60 48 M60 24 L36 48" {...stroke} />
    </Base>
  );
}
