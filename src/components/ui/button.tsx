import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "tertiary"
  | "destructive";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  children: ReactNode;
};

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--color-brand)] text-[var(--color-brand-contrast)] hover:bg-[var(--color-brand-hover)]",
  secondary:
    "bg-[var(--color-paper-raised)] text-[var(--color-ink)] border border-[var(--color-line)] shadow-[var(--shadow-1)] hover:bg-[var(--color-paper-sunken)]",
  tertiary:
    "bg-transparent text-[var(--color-brand)] hover:bg-[var(--color-brand-soft)]",
  destructive:
    "bg-[var(--color-danger)] text-white hover:opacity-90",
};

export function Button({
  variant = "primary",
  className = "",
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={[
        "inline-flex min-h-[var(--touch-min)] items-center justify-center gap-2 rounded-[var(--radius-md)] px-4 text-base font-semibold transition-colors",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]",
        "disabled:cursor-not-allowed disabled:opacity-50",
        VARIANT_CLASS[variant],
        className,
      ].join(" ")}
      {...props}
    >
      {children}
    </button>
  );
}
