"use client";

import { useEffect, useId, useState } from "react";
import { useTranslations } from "next-intl";
import { Logo } from "@/components/brand/logo";
import { Menu, X } from "@/components/icons/lucide";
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

type NavHref = "/home" | "/check" | "/map" | "/pros" | "/info" | "/settings";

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
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();

  const links: { href: NavHref; label: string }[] = [
    { href: "/home", label: t("nav.home") },
    { href: "/check", label: t("nav.check") },
    { href: "/map", label: t("nav.map") },
    ...(features.prosDirectory
      ? [{ href: "/pros" as const, label: t("nav.pros") }]
      : []),
    { href: "/info", label: t("nav.info") },
    { href: "/settings", label: t("nav.settings") },
  ];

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

  // Close mobile menu on navigation / Escape
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [menuOpen]);

  const dark = tone === "dark";

  return (
    <header
      className={[
        "fixed inset-x-0 top-0 z-50 border-b transition-[background-color,box-shadow,border-color,color] duration-[var(--duration-med)] ease-[var(--ease-out)]",
        dark
          ? scrolled || menuOpen
            ? "border-white/10 bg-[var(--color-hero-night)] text-[var(--color-paper)] shadow-[var(--shadow-2)]"
            : "border-transparent bg-[var(--color-hero-night)] text-[var(--color-paper)] shadow-none"
          : scrolled || menuOpen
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
          {links.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              active={isActive(pathname, item.href)}
              reduced={reduced}
              tone={tone}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <LanguageSwitch tone={tone} />
          <button
            type="button"
            className={[
              "inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] md:hidden",
              "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]",
              dark
                ? "text-[var(--color-paper)] hover:bg-white/10"
                : "text-[var(--color-ink)] hover:bg-[var(--color-concrete-100)]",
            ].join(" ")}
            aria-expanded={menuOpen}
            aria-controls={menuId}
            aria-label={menuOpen ? t("nav.closeMenu") : t("nav.openMenu")}
            data-testid="mobile-nav-toggle"
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? (
              <X size={22} strokeWidth={1.85} aria-hidden />
            ) : (
              <Menu size={22} strokeWidth={1.85} aria-hidden />
            )}
          </button>
        </div>
      </div>

      {/* Mobile slide-down menu */}
      <div
        id={menuId}
        className={[
          "md:hidden",
          menuOpen ? "block" : "hidden",
        ].join(" ")}
        data-testid="mobile-nav-panel"
      >
        <button
          type="button"
          className="fixed inset-0 top-[var(--header-h)] z-40 bg-black/35"
          aria-label={t("nav.closeMenu")}
          onClick={() => setMenuOpen(false)}
        />
        <nav
          className={[
            "relative z-50 border-t px-4 pb-4 pt-2",
            dark
              ? "border-white/10 bg-[var(--color-hero-night)]"
              : "border-[var(--color-line)] bg-[var(--color-paper-raised)]",
          ].join(" ")}
          aria-label={t("nav.primary")}
        >
          <ul className="flex flex-col gap-1">
            {links.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={[
                      "flex min-h-[2.75rem] items-center rounded-[var(--radius-md)] px-3 text-[length:var(--text-body)] font-medium",
                      "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]",
                      active
                        ? dark
                          ? "bg-white/15 text-white"
                          : "bg-[var(--color-brand-soft)] text-[var(--color-brand)]"
                        : dark
                          ? "text-white/80 hover:bg-white/10 hover:text-white"
                          : "text-[var(--color-ink)] hover:bg-[var(--color-concrete-100)]",
                    ].join(" ")}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMenuOpen(false)}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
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
  href: NavHref;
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
          "bg-[var(--color-brand)]",
          reduced
            ? ""
            : "origin-center transition-[transform,opacity] duration-[var(--duration-med)] ease-[var(--ease-out)]",
          active ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0",
        ].join(" ")}
      />
    </Link>
  );
}
