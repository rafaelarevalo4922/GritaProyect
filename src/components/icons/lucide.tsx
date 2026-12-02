/**
 * Local Lucide-compatible icons (ISC; see THIRD_PARTY_NOTICES.md) — same stroke weight as lucide-react.
 * Prefer `lucide-react` once `npm install lucide-react` succeeds on this machine.
 */
import type { ReactNode, SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & {
  size?: number;
  strokeWidth?: number;
};

function base(
  {
    size = 24,
    strokeWidth = 1.75,
    className,
    ...rest
  }: IconProps,
  paths: ReactNode,
) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden={rest["aria-hidden"] ?? true}
      {...rest}
    >
      {paths}
    </svg>
  );
}

export function Home(props: IconProps) {
  return base(
    props,
    <>
      <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
      <path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    </>,
  );
}

export function ClipboardCheck(props: IconProps) {
  return base(
    props,
    <>
      <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <path d="m9 14 2 2 4-4" />
    </>,
  );
}

export function Map(props: IconProps) {
  return base(
    props,
    <>
      <path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z" />
      <path d="M15 5.764v15" />
      <path d="M9 3.236v15" />
    </>,
  );
}

export function HardHat(props: IconProps) {
  return base(
    props,
    <>
      <path d="M10 6V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1" />
      <path d="M20 13c0 2.5-1.5 4-4 5.5-1.5.9-3 1.5-4 1.5s-2.5-.6-4-1.5C5.5 17 4 15.5 4 13" />
      <path d="M2 13h20" />
      <path d="M12 13V6" />
      <path d="M6.5 10.5a9 9 0 0 1 11 0" />
    </>,
  );
}

export function Circle(props: IconProps) {
  return base(props, <circle cx="12" cy="12" r="10" />);
}

export function TriangleAlert(props: IconProps) {
  return base(
    props,
    <>
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </>,
  );
}

export function OctagonAlert(props: IconProps) {
  return base(
    props,
    <>
      <path d="M12 16h.01" />
      <path d="M12 8v4" />
      <path d="M15.312 2a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586l-4.688-4.688A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2z" />
    </>,
  );
}

export function Share2(props: IconProps) {
  return base(
    props,
    <>
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <path d="m8.59 13.51 6.83 3.98" />
      <path d="m15.41 6.51-6.82 3.98" />
    </>,
  );
}

export function UserSearch(props: IconProps) {
  return base(
    props,
    <>
      <circle cx="10" cy="7" r="4" />
      <path d="M10.3 15H7a4 4 0 0 0-4 4v2" />
      <circle cx="17" cy="17" r="3" />
      <path d="m21 21-1.9-1.9" />
    </>,
  );
}

export function Check(props: IconProps) {
  return base(props, <path d="M20 6 9 17l-5-5" />);
}

export function Menu(props: IconProps) {
  return base(
    props,
    <>
      <path d="M4 5h16" />
      <path d="M4 12h16" />
      <path d="M4 19h16" />
    </>,
  );
}

export function X(props: IconProps) {
  return base(
    props,
    <>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </>,
  );
}
