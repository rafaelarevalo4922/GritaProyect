"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { citiesGroupedByCountry } from "@/lib/map/demo-cells";
import type { MapCity } from "@/lib/map/types";

type Props = {
  cities: MapCity[];
  value: string;
  onChange: (cityId: string) => void;
  showChips?: boolean;
  testId?: string;
  className?: string;
};

const COUNTRY_LABEL: Record<string, string> = {
  PE: "Perú",
  BO: "Bolivia",
  EC: "Ecuador",
  CL: "Chile",
  CO: "Colombia",
  MX: "México",
  LATAM: "LatAm",
};

/**
 * Searchable city finder + “All cities” default.
 * Combobox filters by city name or country code; chips jump quickly.
 */
export function CitySwitcher({
  cities,
  value,
  onChange,
  showChips = true,
  testId = "city-switcher",
  className = "",
}: Props) {
  const t = useTranslations("map");
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const allOption = cities.find((c) => c.id === "all");
  const cityOptions = useMemo(
    () => cities.filter((c) => c.id !== "all"),
    [cities],
  );
  const selected = cities.find((c) => c.id === value);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return cityOptions;
    return cityOptions.filter((c) => {
      const country = COUNTRY_LABEL[c.countryCode] ?? c.countryCode;
      return (
        c.name.toLowerCase().includes(q) ||
        c.countryCode.toLowerCase().includes(q) ||
        country.toLowerCase().includes(q) ||
        c.id.replace(/_/g, " ").includes(q)
      );
    });
  }, [cityOptions, query]);

  const groups = citiesGroupedByCountry(filtered);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  function pick(id: string) {
    onChange(id);
    setQuery("");
    setOpen(false);
  }

  const displayValue =
    open || query
      ? query
      : value === "all"
        ? t("allCities")
        : selected
          ? `${selected.name} · ${selected.countryCode}`
          : "";

  return (
    <div className={`space-y-2 ${className}`} ref={rootRef}>
      <div className="flex flex-wrap items-end gap-2">
        <button
          type="button"
          data-testid={`${testId}-all`}
          aria-pressed={value === "all"}
          onClick={() => pick("all")}
          className={[
            "min-h-[var(--touch-min)] rounded-[var(--radius-md)] border px-4 text-sm font-semibold transition-colors duration-[var(--duration-fast)]",
            value === "all"
              ? "border-[var(--color-brand)] bg-[var(--color-brand)] text-[var(--color-brand-contrast)]"
              : "border-[var(--color-concrete-300)] bg-[var(--color-paper-raised)] text-[var(--color-ink)] hover:border-[var(--color-brand)]/50",
          ].join(" ")}
        >
          {t("allCitiesShort")}
        </button>

        <label className="relative block min-w-[min(100%,18rem)] flex-1 text-sm">
          <span className="mb-1 block text-[var(--color-ink-muted)]">
            {t("searchCity")}
          </span>
          <input
            type="search"
            role="combobox"
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            data-testid={testId}
            className="min-h-[var(--touch-min)] w-full rounded-[var(--radius-md)] border border-[var(--color-concrete-300)] bg-[var(--color-paper-raised)] px-3"
            placeholder={t("searchCityPlaceholder")}
            value={displayValue}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => {
              setOpen(true);
              if (value !== "all" && selected) {
                setQuery("");
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setOpen(false);
                setQuery("");
              }
              if (e.key === "Enter" && filtered[0]) {
                e.preventDefault();
                pick(filtered[0].id);
              }
            }}
          />
          {open ? (
            <ul
              id={listId}
              role="listbox"
              className="absolute z-30 mt-1 max-h-64 w-full overflow-auto rounded-[var(--radius-md)] border border-[var(--color-line)] bg-[var(--color-paper-raised)] py-1 shadow-[var(--shadow-2)]"
            >
              {allOption ? (
                <li role="option" aria-selected={value === "all"}>
                  <button
                    type="button"
                    className="flex w-full px-3 py-2 text-left text-sm font-semibold text-[var(--color-brand)] hover:bg-[var(--color-brand-soft)]"
                    onClick={() => pick("all")}
                  >
                    {t("allCities")}
                  </button>
                </li>
              ) : null}
              {groups.length === 0 ? (
                <li className="px-3 py-2 text-sm text-[var(--color-ink-muted)]">
                  {t("searchCityEmpty")}
                </li>
              ) : (
                groups.map((g) => (
                  <li key={g.countryCode}>
                    <p className="px-3 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-wide text-[var(--color-ink-muted)]">
                      {COUNTRY_LABEL[g.countryCode] ?? g.countryCode}
                    </p>
                    <ul>
                      {g.cities.map((c) => (
                        <li key={c.id} role="option" aria-selected={value === c.id}>
                          <button
                            type="button"
                            className={[
                              "flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm hover:bg-[var(--color-paper-sunken)]",
                              value === c.id
                                ? "bg-[var(--color-brand-soft)] font-semibold text-[var(--color-brand)]"
                                : "text-[var(--color-ink)]",
                            ].join(" ")}
                            onClick={() => pick(c.id)}
                          >
                            <span>{c.name}</span>
                            <span className="text-xs text-[var(--color-ink-muted)]">
                              {c.countryCode}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))
              )}
            </ul>
          ) : null}
        </label>
      </div>

      {showChips ? (
        <div
          className="flex gap-2 overflow-x-auto pb-1"
          role="group"
          aria-label={t("cityChips")}
        >
          {allOption ? (
            <Chip
              active={value === "all"}
              onClick={() => pick("all")}
              label={t("allCitiesShort")}
            />
          ) : null}
          {cityOptions.map((c) => (
            <Chip
              key={c.id}
              active={value === c.id}
              onClick={() => pick(c.id)}
              label={`${c.name} · ${c.countryCode}`}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

function Chip({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={[
        "min-h-[2.25rem] shrink-0 rounded-full border px-3 text-xs font-semibold transition-colors duration-[var(--duration-fast)]",
        active
          ? "border-[var(--color-brand)] bg-[var(--color-brand)] text-[var(--color-brand-contrast)]"
          : "border-[var(--color-concrete-300)] bg-[var(--color-paper-raised)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]",
      ].join(" ")}
    >
      {label}
    </button>
  );
}
