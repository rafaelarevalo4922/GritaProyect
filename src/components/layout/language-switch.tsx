"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import type { HeaderTone } from "./app-header";

export function LanguageSwitch({ tone = "light" }: { tone?: HeaderTone }) {
  const t = useTranslations("common.language");
  const locale = useLocale() as AppLocale;
  const pathname = usePathname();
  const nextLocale: AppLocale = locale === "es" ? "en" : "es";
  const dark = tone === "dark";

  return (
    <Link
      href={pathname}
      locale={nextLocale}
      aria-label={t("switchLabel")}
      className={[
        "inline-flex min-h-[var(--touch-min)] min-w-[var(--touch-min)] items-center justify-center rounded-[var(--radius-sm)] text-sm font-semibold transition-colors duration-[var(--duration-fast)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]",
        dark
          ? "text-white/75 hover:text-white"
          : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]",
      ].join(" ")}
    >
      {t("switchTo")}
    </Link>
  );
}
