"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Mascot } from "@/components/brand/mascot";
import { useRouter } from "@/i18n/navigation";
import type { StoredDiagnosis } from "@/components/result/result-view";
import { ensureAnonymousSession } from "@/lib/supabase/session";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export default function DemoPage() {
  const t = useTranslations("demo");
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      setBusy(true);
      setError(null);
      try {
        if (isSupabaseConfigured()) {
          await ensureAnonymousSession();
        }
        const res = await fetch("/api/demo/start", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ template: "lima" }),
        });
        const json = (await res.json()) as {
          ok: boolean;
          message?: string;
          input: StoredDiagnosis["input"];
          diagnosis: StoredDiagnosis["diagnosis"];
          city: string;
          countryCode: string;
          assessmentId?: string;
        };
        if (!json.ok) throw new Error(json.message ?? "Demo failed");
        const stored: StoredDiagnosis = {
          input: json.input,
          diagnosis: json.diagnosis,
          city: json.city,
          countryCode: json.countryCode,
          hazardAttribution:
            "E.030-2018, Anexo de zonificación sísmica — Zona 4 costa (incl. Lima)",
          lat: -12.046,
          lng: -77.043,
        };
        sessionStorage.setItem("grieta.lastDiagnosis", JSON.stringify(stored));
        sessionStorage.setItem("grieta.isDemo", "1");
        if (json.assessmentId) {
          window.localStorage.setItem(
            "grieta.check.assessmentId.v1",
            json.assessmentId,
          );
        }
        const { saveCompletedResult } = await import(
          "@/lib/home/result-history"
        );
        saveCompletedResult({ data: stored, isDemo: true, id: "demo-lima" });
        if (!cancelled) router.replace("/result/demo-lima");
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : t("error"));
          setBusy(false);
        }
      }
    }
    void run();
    return () => {
      cancelled = true;
    };
  }, [router, t]);

  async function reset() {
    await fetch("/api/demo/reset", { method: "POST" });
    sessionStorage.removeItem("grieta.lastDiagnosis");
    sessionStorage.removeItem("grieta.isDemo");
    setBusy(true);
    setError(null);
    window.location.reload();
  }

  return (
    <AppShell showNav={false}>
      <div className="mx-auto flex max-w-[var(--wizard-max)] flex-col items-center gap-4 py-16 text-center">
        <Mascot className="h-20 w-20 text-[var(--color-brand)]" />
        <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold">
          {t("title")}
        </h1>
        <p className="rounded-[var(--radius-md)] bg-[var(--color-level-amber-bg)] px-3 py-2 text-sm text-[var(--color-level-amber)]">
          {t("banner")}
        </p>
        {busy ? (
          <p className="text-[var(--color-ink-muted)]">{t("loading")}</p>
        ) : null}
        {error ? (
          <>
            <p className="text-[var(--color-danger)]">{error}</p>
            <Button type="button" onClick={() => void reset()}>
              {t("reset")}
            </Button>
          </>
        ) : null}
      </div>
    </AppShell>
  );
}
