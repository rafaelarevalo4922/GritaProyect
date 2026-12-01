"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Logo } from "@/components/brand/logo";
import { Link, usePathname } from "@/i18n/navigation";
import { LanguageSwitch } from "./language-switch";
import { getClientFeatures } from "@/lib/features-client";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

export type HeaderTone = "dark" | "light";

type AppHeaderProps = {
  /**
   * When set, header stays dark while this element is on screen,
   * then switches to the light paper style (scroll companion).
   */
  darkZoneId?: string | null;
  /** Force starting tone before observer/scroll runs. */
  initialTone?: HeaderTone;
};

export function AppHeader({
  darkZoneId = null,
  initialTone = "light",
}: AppHeaderProps) {
  const t = useTranslations("common");
  const features = getClientFeatures();
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const [tone, setTone] = useState<HeaderTone>(initialTone);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!darkZoneId) {
      setTone("light");
      return;
    }
    const el = document.getElementById(darkZoneId);
    if (!el || typeof IntersectionObserver === "undefined") {
      setTone(initialTone);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        setTone(entry.isIntersecting && entry.intersectionRatio > 0.12 ? "dark" : "light");
      },
      { threshold: [0, 0.12, 0.25, 0.5, 0.75, 1] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [darkZoneId, initialTone]);

  const dark = tone === "dark";

  return (
    <header
      className={[
        "fixed inset-x-0 top-0 z-50 border-b transition-[background-color,box-shadow,border-color,color] duration-[var(--duration-med)] ease-[var(--ease-out)]",
        dark
          ? scrolled
            ? "border-white/10 bg-[var(--color-hero-night)] text-[var(--color-paper)] shadow-[var(--shadow-2)]"
            : "border-transparent bg-[var(--color-hero-night)] text-[var(--color-paper)] shadow-none"
          : scrolled
            ? "border-[var(--color-line)] bg-[var(--color-paper-raised)] text-[var(--color-ink)] shadow-[var(--shadow-2)]"
            : "border-transparent bg-[var(--color-paper)] text-[var(--color-ink)] shadow-none",
      ].join(" ")}
      data-tone={tone}
      data-scrolled={scrolled ? "true" : "false"}
    >
      <div className="mx-auto flex h-[var(--header-h)] max-w-[var(--content-max)] items-center justify-between gap-3 px-4">
        <Link
          href="/"
          className={[
            "shrink-0 transition-opacity duration-[var(--duration-fast)] hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]",
            dark ? "text-[var(--color-paper)]" : "text-[var(--color-ink)]",
          ].join(" ")}
        >
          <Logo title={t("brand")} className="h-8 w-auto" />
        </Link>
        <nav
          className="hidden items-center gap-0.5 md:flex"
          aria-label={t("nav.primary")}
        >
          <NavLink href="/home" active={isActive(pathname, "/home")} reduced={reduced} tone={tone}>
            {t("nav.home")}
          </NavLink>
          <NavLink href="/check" active={isActive(pathname, "/check")} reduced={reduced} tone={tone}>
            {t("nav.check")}
          </NavLink>
          <NavLink href="/map" active={isActive(pathname, "/map")} reduced={reduced} tone={tone}>
            {t("nav.map")}
          </NavLink>
          {features.prosDirectory ? (
            <NavLink href="/pros" active={isActive(pathname, "/pros")} reduced={reduced} tone={tone}>
              {t("nav.pros")}
            </NavLink>
          ) : null}
          <NavLink
            href="/settings"
            active={isActive(pathname, "/settings")}
            reduced={reduced}
            tone={tone}
          >
            {t("nav.settings")}
          </NavLink>
        </nav>
        <LanguageSwitch tone={tone} />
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
  reduced,
  tone,
}: {
  href: "/home" | "/check" | "/map" | "/pros" | "/settings";
  children: string;
  active: boolean;
  reduced: boolean;
  tone: HeaderTone;
}) {
  const dark = tone === "dark";
  return (
    <Link
      href={href}
      className={[
        "group relative rounded-[var(--radius-md)] px-3 py-2 text-sm font-medium",
        reduced
          ? ""
          : "transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)]",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]",
        active
          ? dark
            ? "text-white"
            : "text-[var(--color-brand)]"
          : dark
            ? "text-white/70 hover:text-white"
            : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]",
      ].join(" ")}
      aria-current={active ? "page" : undefined}
    >
      <span
        aria-hidden
        className={[
          "absolute inset-0 -z-10 rounded-[var(--radius-md)]",
          dark ? "bg-white/15" : "bg-[var(--color-brand-soft)]",
          reduced
            ? ""
            : "transition-opacity duration-[var(--duration-med)] ease-[var(--ease-out)]",
          active ? "opacity-100" : "opacity-0 group-hover:opacity-70",
        ].join(" ")}
      />
      {children}
      <span
        aria-hidden
        className={[
          "absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full",
          dark ? "bg-[var(--color-brand)]" : "bg-[var(--color-brand)]",
          reduced
            ? ""
            : "origin-center transition-[transform,opacity] duration-[var(--duration-med)] ease-[var(--ease-out)]",
          active ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0",
        ].join(" ")}
      />
    </Link>
  );
}
