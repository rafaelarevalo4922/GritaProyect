"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import type { MapCell, MapCity } from "@/lib/map/types";
import { Link } from "@/i18n/navigation";

export function InstitutionsView() {
  const t = useTranslations("institutions");
  const [cityId, setCityId] = useState("lima");
  const [cities, setCities] = useState<MapCity[]>([]);
  const [cells, setCells] = useState<MapCell[]>([]);

  useEffect(() => {
    void fetch(`/api/map/cells?city=${cityId}`)
      .then((r) => r.json())
      .then((data: { ok: boolean; cells: MapCell[]; cities: MapCity[] }) => {
        if (!data.ok) return;
        setCities(data.cities);
        setCells(data.cells);
      });
  }, [cityId]);

  const totals = useMemo(() => {
    return cells.reduce(
      (acc, c) => {
        acc.homes += c.totalCount;
        acc.green += c.greenCount;
        acc.yellow += c.yellowCount;
        acc.red += c.redCount;
        return acc;
      },
      { homes: 0, green: 0, yellow: 0, red: 0 },
    );
  }, [cells]);

  function exportCsv() {
    const header = [
      "grid_cell_id",
      "center_lat",
      "center_lng",
      "total_count",
      "green_count",
      "yellow_count",
      "red_count",
      "elevated_share",
    ];
    const rows = cells.map((c) =>
      [
        c.gridCellId,
        c.centerLat,
        c.centerLng,
        c.totalCount,
        c.greenCount,
        c.yellowCount,
        c.redCount,
        c.elevatedShare,
      ].join(","),
    );
    const blob = new Blob([[header.join(","), ...rows].join("\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `grieta-cells-${cityId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AppShell>
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--color-brand)]">
        {t("preview")}
      </p>
      <h1 className="mb-2 font-[family-name:var(--font-heading)] text-2xl font-bold">
        {t("title")}
      </h1>
      <p className="mb-6 max-w-[40ch] text-sm text-[var(--color-ink-muted)]">
        {t("subtitle")}
      </p>

      <label className="mb-6 block text-sm">
        <span className="mb-1 block text-[var(--color-ink-muted)]">{t("city")}</span>
        <select
          className="min-h-[var(--touch-min)] rounded-[var(--radius-md)] border border-[var(--color-concrete-300)] bg-[var(--color-paper-raised)] px-3"
          value={cityId}
          onChange={(e) => setCityId(e.target.value)}
        >
          {(cities.length
            ? cities
            : [
                { id: "lima", name: "Lima" },
                { id: "cochabamba", name: "Cochabamba" },
              ]
          ).map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>

      <ul className="mb-8 grid gap-3 sm:grid-cols-2 md:grid-cols-4">
        <li className="border-t border-[var(--color-concrete-300)] pt-2">
          <p className="text-sm text-[var(--color-ink-muted)]">{t("totals.homes")}</p>
          <p className="text-2xl font-semibold tabular-nums">{totals.homes}</p>
        </li>
        <li className="border-t border-[var(--color-concrete-300)] pt-2">
          <p className="text-sm text-[var(--color-ink-muted)]">{t("totals.green")}</p>
          <p className="text-2xl font-semibold tabular-nums">{totals.green}</p>
        </li>
        <li className="border-t border-[var(--color-concrete-300)] pt-2">
          <p className="text-sm text-[var(--color-ink-muted)]">{t("totals.yellow")}</p>
          <p className="text-2xl font-semibold tabular-nums">{totals.yellow}</p>
        </li>
        <li className="border-t border-[var(--color-concrete-300)] pt-2">
          <p className="text-sm text-[var(--color-ink-muted)]">{t("totals.red")}</p>
          <p className="text-2xl font-semibold tabular-nums">{totals.red}</p>
        </li>
      </ul>

      <div className="flex flex-wrap gap-3">
        <Button type="button" onClick={exportCsv} disabled={cells.length === 0}>
          {t("exportCsv")}
        </Button>
        <Link href="/map">
          <Button type="button" variant="secondary">
            {t("openMap")}
          </Button>
        </Link>
      </div>
      <p className="mt-4 text-xs text-[var(--color-ink-muted)]">{t("kNote")}</p>
    </AppShell>
  );
}
