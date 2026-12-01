"use client";

import { useTranslations } from "next-intl";
import { Home, ClipboardCheck, Map, HardHat } from "@/components/icons/lucide";
import { Link, usePathname } from "@/i18n/navigation";
import { getClientFeatures } from "@/lib/features-client";

const ALL_ITEMS = [
  { href: "/home", key: "home", flag: null, Icon: Home },
  { href: "/check", key: "check", flag: null, Icon: ClipboardCheck },
  { href: "/map", key: "map", flag: null, Icon: Map },
  { href: "/pros", key: "pros", flag: "prosDirectory" as const, Icon: HardHat },
] as const;

export function BottomNav() {
  const t = useTranslations("common.nav");
  const pathname = usePathname();
  const features = getClientFeatures();
  const items = ALL_ITEMS.filter((item) => {
    if (item.flag === "prosDirectory") return features.prosDirectory;
    return true;
  });

  const activeIndex = Math.max(
    0,
    items.findIndex(
      (item) =>
        pathname === item.href || pathname.startsWith(`${item.href}/`),
    ),
  );

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-[var(--color-line)] bg-[var(--color-paper-raised)]/92 shadow-[var(--shadow-2)] backdrop-blur-md md:hidden"
      aria-label={t("primary")}
    >
      <ul className="relative mx-auto flex h-[var(--bottom-nav-h)] max-w-[var(--content-max)] items-stretch">
        <span
          aria-hidden
          className="pointer-events-none absolute top-0 h-0.5 rounded-full bg-[var(--color-brand)] transition-[left,width] duration-[var(--duration-med)] ease-[var(--ease-out)]"
          style={{
            width: `${100 / items.length}%`,
            left: `${(100 / items.length) * activeIndex}%`,
          }}
        />
        {items.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.Icon;
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                className={[
                  "flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors duration-[var(--duration-fast)]",
                  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--color-focus-ring)]",
                  active
                    ? "text-[var(--color-brand)]"
                    : "text-[var(--color-ink-muted)]",
                ].join(" ")}
                aria-current={active ? "page" : undefined}
              >
                <span
                  className={[
                    "flex h-8 w-8 items-center justify-center rounded-full transition-[background-color,transform] duration-[var(--duration-med)] ease-[var(--ease-out)]",
                    active
                      ? "bg-[var(--color-brand-soft)] scale-105"
                      : "bg-transparent",
                  ].join(" ")}
                >
                  <Icon
                    size={20}
                    strokeWidth={1.75}
                    aria-hidden
                    className={active ? "opacity-100" : "opacity-80"}
                  />
                </span>
                {t(item.key)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
