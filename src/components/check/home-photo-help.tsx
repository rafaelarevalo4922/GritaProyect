"use client";

import type { RefObject } from "react";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type { Typology, YesNoUnknown } from "@/domain/types";

type HomePhotoHelpProps = {
  questionId: string;
  fileInputRef: RefObject<HTMLInputElement | null>;
  onSuggest: (partial: {
    typology?: Typology;
    openGroundFloor?: YesNoUnknown;
  }) => void;
};

export function HomePhotoHelp({
  questionId,
  fileInputRef,
  onSuggest,
}: HomePhotoHelpProps) {
  const tHome = useTranslations("check.home");
  const [chip, setChip] = useState<string | null>(null);
  const [pending, setPending] = useState<{
    typology?: Typology;
    openGroundFloor?: YesNoUnknown;
  } | null>(null);

  async function onFile(file: File) {
    setChip(null);
    setPending(null);
    try {
      const body = new FormData();
      body.set("file", file);
      body.set(
        "question",
        questionId === "open_ground_floor" ? "open_ground_floor" : "typology",
      );
      const res = await fetch("/api/home/suggest", { method: "POST", body });
      const json = (await res.json()) as {
        ok: boolean;
        suggestion: {
          typology?: Typology;
          openGroundFloor?: YesNoUnknown;
          confidence: number;
        } | null;
      };
      if (!json.ok || !json.suggestion) return;

      let label: string | null = null;
      if (json.suggestion.typology) {
        label = tHome(
          `questions.typology.options.${json.suggestion.typology}.title`,
        );
      } else if (json.suggestion.openGroundFloor === "yes") {
        label = tHome("questions.open_ground_floor.options.yes.title");
      }
      if (!label) return;

      setPending({
        typology: json.suggestion.typology,
        openGroundFloor: json.suggestion.openGroundFloor,
      });
      setChip(label);
    } catch {
      // Silent failure — never block the step
    }
  }

  return (
    <div className="space-y-2">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void onFile(file);
          e.target.value = "";
        }}
      />
      <Button
        type="button"
        variant="tertiary"
        onClick={() => fileInputRef.current?.click()}
      >
        {tHome("photoHelp")}
      </Button>
      {chip && pending ? (
        <div
          className="flex flex-col gap-2 rounded-[var(--radius-md)] border border-[var(--color-brand)] bg-[var(--color-paper-raised)] p-3"
          role="status"
        >
          <p className="text-sm text-[var(--color-ink)]">
            {tHome("suggestion", { label: chip })}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              onClick={() => {
                onSuggest(pending);
                setChip(null);
                setPending(null);
              }}
            >
              {tHome("suggestionYes")}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setChip(null);
                setPending(null);
              }}
            >
              {tHome("suggestionNo")}
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
