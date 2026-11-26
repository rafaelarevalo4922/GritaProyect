"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Link } from "@/i18n/navigation";
import type { StoredDiagnosis } from "@/components/result/result-view";
import {
  SAMPLE_PROFESSIONALS,
  SPECIALTIES,
  type Professional,
} from "@/lib/pros/sample";
import { saveLead } from "@/lib/pros/leads";

export function ProsDirectory() {
  const t = useTranslations("pros");
  const locale = useLocale();
  const [city, setCity] = useState<"Lima" | "Cochabamba">("Lima");
  const [specialty, setSpecialty] = useState<string>("all");
  const [result, setResult] = useState<StoredDiagnosis | null>(null);
  const [selected, setSelected] = useState<Professional | null>(null);
  const [consent, setConsent] = useState(false);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("grieta.lastDiagnosis");
      if (raw) setResult(JSON.parse(raw) as StoredDiagnosis);
    } catch {
      setResult(null);
    }
  }, []);

  const list = useMemo(() => {
    return SAMPLE_PROFESSIONALS.filter((p) => {
      if (p.city !== city) return false;
      if (specialty !== "all" && p.specialty !== specialty) return false;
      return true;
    });
  }, [city, specialty]);

  async function submitLead() {
    if (!selected || !result || !consent) return;
    setBusy(true);
    try {
      const res = await fetch("/api/report/share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          diagnosis: result.diagnosis,
          assessmentId:
            window.localStorage.getItem("grieta.check.assessmentId.v1") ??
            undefined,
          input: {
            soil: result.input.soil,
            typology: result.input.typology,
            floors: result.input.floors,
            hazardLevel: result.input.hazardLevel,
          },
          city: result.city ?? city,
          countryCode: result.countryCode,
        }),
      });
      const json = (await res.json()) as { ok: boolean; token?: string };
      if (!json.ok || !json.token) return;
      saveLead({
        id: `lead-${Date.now()}`,
        professionalId: selected.id,
        city: result.city ?? city,
        level: result.diagnosis.level,
        reportToken: json.token,
        consentedAt: new Date().toISOString(),
      });
      setDone(true);
      setSelected(null);
      setConsent(false);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AppShell>
      <h1 className="mb-2 font-[family-name:var(--font-heading)] text-2xl font-bold">
        {t("title")}
      </h1>
      <p className="mb-6 text-sm text-[var(--color-ink-muted)]">{t("subtitle")}</p>

      {done ? (
        <p
          className="mb-6 rounded-[var(--radius-md)] bg-[var(--color-level-green-bg)] px-3 py-2 text-sm text-[var(--color-level-green)]"
          role="status"
        >
          {t("leadSent")}
        </p>
      ) : null}

      <div className="mb-4 flex flex-wrap gap-3">
        <label className="text-sm">
          <span className="mb-1 block text-[var(--color-ink-muted)]">
            {t("city")}
          </span>
          <select
            className="min-h-[var(--touch-min)] rounded-[var(--radius-md)] border border-[var(--color-concrete-300)] bg-[var(--color-paper-raised)] px-3"
            value={city}
            onChange={(e) => setCity(e.target.value as "Lima" | "Cochabamba")}
          >
            <option value="Lima">Lima</option>
            <option value="Cochabamba">Cochabamba</option>
          </select>
        </label>
      </div>

      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          className={`min-h-[2.5rem] shrink-0 rounded-[var(--radius-md)] border px-3 text-sm ${
            specialty === "all"
              ? "border-[var(--color-brand)] bg-[var(--color-brand)] text-[var(--color-brand-contrast)]"
              : "border-[var(--color-concrete-300)] bg-[var(--color-paper-raised)]"
          }`}
          onClick={() => setSpecialty("all")}
        >
          {t("specialty.all")}
        </button>
        {SPECIALTIES.map((s) => (
          <button
            key={s}
            type="button"
            className={`min-h-[2.5rem] shrink-0 rounded-[var(--radius-md)] border px-3 text-sm ${
              specialty === s
                ? "border-[var(--color-brand)] bg-[var(--color-brand)] text-[var(--color-brand-contrast)]"
                : "border-[var(--color-concrete-300)] bg-[var(--color-paper-raised)]"
            }`}
            onClick={() => setSpecialty(s)}
          >
            {t(`specialty.${s}`)}
          </button>
        ))}
      </div>

      <ul className="space-y-3">
        {list.map((pro) => (
          <li
            key={pro.id}
            className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-concrete-300)] pt-3"
          >
            <div>
              <p className="font-semibold">
                {pro.name}{" "}
                <span className="ml-2 text-xs font-medium text-[var(--color-ink-muted)]">
                  {t("sampleBadge")}
                </span>
              </p>
              <p className="text-sm text-[var(--color-ink-muted)]">
                {t(`specialty.${pro.specialty}`)} · {pro.city}
              </p>
            </div>
            <Button
              type="button"
              variant="secondary"
              disabled={!result}
              onClick={() => {
                setSelected(pro);
                setConsent(false);
              }}
            >
              {t("requestReview")}
            </Button>
          </li>
        ))}
      </ul>

      {!result ? (
        <p className="mt-6 text-sm text-[var(--color-ink-muted)]">
          {t("needResult")}{" "}
          <Link href="/check/location" className="underline">
            {t("startCheck")}
          </Link>
        </p>
      ) : null}

      <BottomSheet
        open={Boolean(selected)}
        title={t("consentTitle")}
        onClose={() => setSelected(null)}
        closeLabel={t("close")}
      >
        <p className="mb-3 text-sm text-[var(--color-ink-muted)]">
          {t("consentBody")}
        </p>
        <ul className="mb-4 list-disc pl-5 text-sm">
          <li>{t("share.reportLink")}</li>
          <li>{t("share.city")}</li>
          <li>{t("share.level")}</li>
          <li>{t("share.noAddress")}</li>
        </ul>
        <label className="mb-4 flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            className="mt-1"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
          />
          <span>{t("consentCheck")}</span>
        </label>
        <Button
          type="button"
          disabled={!consent || busy}
          onClick={() => void submitLead()}
        >
          {t("confirmLead")}
        </Button>
        <p className="mt-2 text-xs text-[var(--color-ink-muted)]">
          {locale.toUpperCase()} · {selected?.name}
        </p>
      </BottomSheet>
    </AppShell>
  );
}
