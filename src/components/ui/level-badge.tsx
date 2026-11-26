import { Circle, TriangleAlert, OctagonAlert } from "@/components/icons/lucide";
import type { Level } from "@/domain/levels";

const STYLES: Record<
  Level,
  { bg: string; fg: string; Icon: typeof Circle }
> = {
  green: {
    bg: "var(--color-level-green-bg)",
    fg: "var(--color-level-green)",
    Icon: Circle,
  },
  yellow: {
    bg: "var(--color-level-amber-bg)",
    fg: "var(--color-level-amber)",
    Icon: TriangleAlert,
  },
  red: {
    bg: "var(--color-level-red-bg)",
    fg: "var(--color-level-red)",
    Icon: OctagonAlert,
  },
};

type LevelBadgeProps = {
  level: Level;
  /** Localized level word — required so color is never the only cue. */
  label: string;
  className?: string;
  /** Larger icon chip for the result hero panel. */
  size?: "sm" | "lg";
};

export function LevelBadge({
  level,
  label,
  className = "",
  size = "sm",
}: LevelBadgeProps) {
  const s = STYLES[level];
  const Icon = s.Icon;
  const iconSize = size === "lg" ? 22 : 14;

  return (
    <span
      className={[
        "inline-flex items-center gap-2 font-semibold",
        size === "lg"
          ? "rounded-[var(--radius-md)] px-3 py-2 text-base"
          : "rounded-full px-3 py-1 text-sm",
        className,
      ].join(" ")}
      style={{ background: s.bg, color: s.fg }}
    >
      <Icon size={iconSize} strokeWidth={1.75} aria-hidden />
      <span>{label}</span>
    </span>
  );
}
