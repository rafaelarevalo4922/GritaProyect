"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { CheckStepHeader } from "@/components/check/check-step-header";
import { CrackLine } from "@/components/brand/crack-line";
import { CameraOverlay } from "@/components/check/camera-overlay";
import { processImageFile } from "@/lib/images/process";
import {
  loadCracksDraft,
  saveCracksDraft,
  type CrackDraftFinding,
} from "@/lib/check/cracks-draft";
import {
  createDebouncedRemoteSaver,
  getStoredAssessmentId,
  hydrateDraft,
} from "@/lib/data/draft-sync";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { SyncBanner } from "@/components/check/sync-banner";
import { Link, useRouter } from "@/i18n/navigation";

const MAX_CRACKS = 8;

export function CracksStep() {
  const t = useTranslations("check");
  const tC = useTranslations("check.cracks");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const [findings, setFindings] = useState<CrackDraftFinding[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const saveRemote = useMemo(() => createDebouncedRemoteSaver(400), []);
  const [lastQuality, setLastQuality] = useState<{
    isBlurry: boolean;
    isDark: boolean;
  } | null>(null);

  useEffect(() => {
    const draft = loadCracksDraft();
    if (draft) setFindings(draft.findings);
    void hydrateDraft().then(() => {
      const remote = loadCracksDraft();
      if (remote) setFindings(remote.findings);
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const cracks = {
      findings,
      noCracks: findings.length === 0,
      updatedAt: new Date().toISOString(),
    };
    saveCracksDraft(cracks);
    saveRemote({
      currentStep: "cracks",
      cracks: {
        ...cracks,
        findings: findings.map((f) => ({
          id: f.id,
          label: f.label,
          quality: f.quality,
          suggestion: f.suggestion,
          confirmed: f.confirmed,
          analyzeFailed: f.analyzeFailed,
        })),
      },
    });
  }, [findings, hydrated, saveRemote]);

  async function onPick(file: File) {
    if (findings.length >= MAX_CRACKS) return;
    setAnalyzing(true);
    setLastQuality(null);
    try {
      const processed = await processImageFile(file);
      setLastQuality({
        isBlurry: processed.quality.isBlurry,
        isDark: processed.quality.isDark,
      });

      const id = crypto.randomUUID();
      const previewUrl = URL.createObjectURL(processed.blob);
      const assessmentId = getStoredAssessmentId();
      if (isSupabaseConfigured() && assessmentId) {
        try {
          const signRes = await fetch("/api/photos/sign", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              assessmentId,
              findingId: id,
              kind: "close",
              n: 1,
            }),
          });
          const signed = (await signRes.json()) as {
            ok: boolean;
            path?: string;
            signedUrl?: string;
            token?: string;
          };
          if (signed.ok && signed.signedUrl) {
            await fetch(signed.signedUrl, {
              method: "PUT",
              headers: { "Content-Type": "image/jpeg" },
              body: processed.blob,
            });
            await fetch("/api/photos/complete", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                findingId: id,
                path: signed.path,
                kind: "close",
                quality: processed.quality,
              }),
            });
          }
        } catch {
          // Local preview still works if upload fails.
        }
      }
      const form = new FormData();
      form.set("file", processed.blob, `${id}.jpg`);
      form.set("fixtureHint", file.name);

      let suggestion: CrackDraftFinding["suggestion"];
      let analyzeFailed = false;
      try {
        const res = await fetch("/api/cracks/analyze", {
          method: "POST",
          body: form,
        });
        const json = (await res.json()) as {
          ok: boolean;
          suggestion?: CrackDraftFinding["suggestion"];
        };
        if (json.ok && json.suggestion) suggestion = json.suggestion;
        else analyzeFailed = true;
      } catch {
        analyzeFailed = true;
      }

      setFindings((prev) => [
        ...prev,
        {
          id,
          label: tC("crackLabel", { n: prev.length + 1 }),
          previewUrl,
          quality: {
            isBlurry: processed.quality.isBlurry,
            isDark: processed.quality.isDark,
          },
          suggestion,
          analyzeFailed,
        },
      ]);
    } finally {
      setAnalyzing(false);
    }
  }

  function removeFinding(id: string) {
    setFindings((prev) => prev.filter((f) => f.id !== id));
    if (isSupabaseConfigured()) {
      void fetch(`/api/photos?findingId=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
    }
  }

  return (
    <AppShell showNav={false}>
      <div className="mx-auto flex max-w-[var(--wizard-max)] flex-col gap-6">
        <SyncBanner />
        <CheckStepHeader
          current={3}
          label={t("stepLabel")}
          estimateLabel={t("estimate")}
        />
        <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold">
          {tC("title")}
        </h1>
        <p className="text-[var(--color-ink-muted)]">{tC("intro")}</p>
        <ol className="list-decimal space-y-1 pl-5 text-sm text-[var(--color-ink-muted)]">
          <li>{tC("guide1")}</li>
          <li>{tC("guide2")}</li>
          <li>{tC("guide3")}</li>
        </ol>

        <CameraOverlay
          inputRef={inputRef}
          onPick={onPick}
          disabled={analyzing || findings.length >= MAX_CRACKS}
        />

        {analyzing ? (
          <div className="space-y-2" role="status">
            <CrackLine animated label={tC("analyzing")} />
            <p className="text-sm text-[var(--color-ink-muted)]">{tC("analyzing")}</p>
          </div>
        ) : null}

        {lastQuality ? (
          <ul className="space-y-1 text-sm">
            <li>
              {lastQuality.isBlurry ? tC("qualityBlurry") : tC("qualitySharp")}
            </li>
            <li>
              {lastQuality.isDark ? tC("qualityDark") : tC("qualityBright")}
            </li>
          </ul>
        ) : null}

        <ul className="space-y-3">
          {findings.map((f) => (
            <li
              key={f.id}
              className="flex items-center gap-3 rounded-[var(--radius-md)] border border-[var(--color-concrete-300)] bg-[var(--color-paper-raised)] p-3"
            >
              {f.previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={f.previewUrl}
                  alt={f.label}
                  className="h-16 w-16 rounded object-cover"
                />
              ) : null}
              <div className="flex-1">
                <p className="font-semibold">{f.label}</p>
                {f.analyzeFailed ? (
                  <p className="text-xs text-[var(--color-ink-muted)]">
                    {tC("analyzeFailed")}
                  </p>
                ) : null}
              </div>
              <Button
                type="button"
                variant="tertiary"
                aria-label={tC("deleteCrack")}
                onClick={() => removeFinding(f.id)}
              >
                ✕
              </Button>
            </li>
          ))}
        </ul>

        <Button
          type="button"
          variant="secondary"
          onClick={() => {
            saveCracksDraft({
              findings: [],
              noCracks: true,
              updatedAt: new Date().toISOString(),
            });
            router.push("/check/confirm");
          }}
        >
          {tC("noCracks")}
        </Button>

        <div className="sticky bottom-0 flex gap-3 bg-[var(--color-paper)] py-3">
          <Link
            href="/check/home"
            className="inline-flex min-h-[var(--touch-min)] flex-1 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-concrete-300)] px-4 font-semibold"
          >
            {tCommon("actions.back")}
          </Link>
          <Button
            className="flex-1"
            disabled={analyzing}
            onClick={() => router.push("/check/confirm")}
          >
            {tC("continue")}
          </Button>
        </div>
      </div>
    </AppShell>
  );
}
