"use client";

import { useTranslations } from "next-intl";
import { Logo } from "@/components/brand/logo";
import { Link, usePathname } from "@/i18n/navigation";
import { LanguageSwitch } from "./language-switch";
import { getClientFeatures } from "@/lib/features-client";

export function AppHeader() {
  const t = useTranslations("common");
  const features = getClientFeatures();
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-line)] bg-[var(--color-paper)]/95 shadow-[var(--shadow-1)] backdrop-blur">
      <div className="mx-auto flex h-[var(--header-h)] max-w-[var(--content-max)] items-center justify-between px-4">
        <Link
          href="/"
          className="text-[var(--color-ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
        >
          <Logo title={t("brand")} className="h-8 w-auto" />
        </Link>
        <nav
          className="hidden items-center gap-1 md:flex"
          aria-label={t("nav.primary")}
        >
          <NavLink href="/home" active={isActive(pathname, "/home")}>
            {t("nav.home")}
          </NavLink>
          <NavLink href="/check" active={isActive(pathname, "/check")}>
            {t("nav.check")}
          </NavLink>
          <NavLink href="/map" active={isActive(pathname, "/map")}>
            {t("nav.map")}
          </NavLink>
          {features.prosDirectory ? (
            <NavLink href="/pros" active={isActive(pathname, "/pros")}>
              {t("nav.pros")}
            </NavLink>
          ) : null}
          <NavLink
            href="/settings"
            active={isActive(pathname, "/settings")}
          >
            {t("nav.settings")}
          </NavLink>
        </nav>
        <LanguageSwitch />
      </div>
    </header>
  );
}

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLink({
  href,
  children,
  active,
}: {
  href: "/home" | "/check" | "/map" | "/pros" | "/settings";
  children: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={[
        "rounded-[var(--radius-md)] px-3 py-2 text-sm font-medium transition-colors duration-[var(--duration-fast)]",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]",
        active
          ? "bg-[var(--color-brand-soft)] text-[var(--color-brand)]"
          : "text-[var(--color-ink-muted)] hover:bg-[var(--color-paper-sunken)] hover:text-[var(--color-ink)]",
      ].join(" ")}
      aria-current={active ? "page" : undefined}
    >
      {children}
    </Link>
  );
}
