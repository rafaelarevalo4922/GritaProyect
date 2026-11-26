"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { AppShell } from "@/components/layout/app-shell";
import {
  ResultView,
  type StoredDiagnosis,
} from "@/components/result/result-view";
import { Link } from "@/i18n/navigation";
import { loadLocationDraft } from "@/lib/check/draft-store";
import {
  getSavedResult,
  saveCompletedResult,
} from "@/lib/home/result-history";

type Props = {
  params: Promise<{ id: string }>;
};

export default function ResultPage({ params }: Props) {
  const t = useTranslations("result");
  const [data, setData] = useState<StoredDiagnosis | null>(null);
  const [resultId, setResultId] = useState<string>("local");

  useEffect(() => {
    let cancelled = false;
    void params.then(({ id }) => {
      if (cancelled) return;
      setResultId(id);
      try {
        const fromHistory = getSavedResult(id);
        if (fromHistory) {
          setData(fromHistory.data);
          return;
        }

        const raw = sessionStorage.getItem("grieta.lastDiagnosis");
        if (!raw) {
          setData(null);
          return;
        }
        const parsed = JSON.parse(raw) as StoredDiagnosis;
        const loc = loadLocationDraft();
        const merged: StoredDiagnosis = {
          ...parsed,
          hazardAttribution:
            loc?.hazardAttribution ?? parsed.hazardAttribution,
          city: parsed.city ?? loc?.city,
          countryCode: parsed.countryCode ?? loc?.countryCode,
          lat: parsed.lat ?? loc?.lat,
          lng: parsed.lng ?? loc?.lng,
        };
        setData(merged);

        const isDemo =
          id === "demo" ||
          sessionStorage.getItem("grieta.isDemo") === "1";
        saveCompletedResult({
          data: merged,
          isDemo,
          id: isDemo ? "demo-lima" : id === "local" ? undefined : id,
        });
      } catch {
        setData(null);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [params]);

  if (!data) {
    return (
      <AppShell>
        <p className="mb-4 text-[var(--color-ink-muted)]">{t("title")}</p>
        <Link href="/check/location" className="underline">
          {t("startCheck")}
        </Link>
      </AppShell>
    );
  }

  return <ResultView data={data} resultId={resultId} />;
}
