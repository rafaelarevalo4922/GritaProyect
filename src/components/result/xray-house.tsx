"use client";

import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import type { AssessmentInput, Diagnosis } from "@/domain/types";
import { Button } from "@/components/ui/button";

type WeakPoint = {
  id: string;
  label: string;
  x: number;
  y: number;
  n: number;
};

type XRayHouseProps = {
  input: AssessmentInput;
  diagnosis: Diagnosis;
};

function typologyFill(typology: AssessmentInput["typology"]): string {
  switch (typology) {
    case "adobe":
      return "#c4a574";
    case "unreinforced_masonry":
      return "#9a8f86";
    case "confined_masonry":
      return "#7d8794";
    case "rc_frame_infill":
      return "#6b7c8f";
    case "light_frame":
      return "#b08968";
    default:
      return "#8a8580";
  }
}

function weakPointsFromDiagnosis(
  diagnosis: Diagnosis,
  input: AssessmentInput,
  t: (key: string) => string,
): WeakPoint[] {
  const points: Omit<WeakPoint, "n">[] = [];
  const codes = [
    ...diagnosis.redFlags.map((f) => f.code),
    ...diagnosis.reasons.map((r) => r.code),
  ];
  const seen = new Set<string>();

  const push = (key: string, label: string, x: number, y: number) => {
    if (seen.has(key)) return;
    seen.add(key);
    points.push({ id: key, label, x, y });
  };

  for (const code of codes) {
    if (code.includes("open_ground")) {
      push("open_ground", t("weak.openGround"), 70, 210);
    } else if (code.includes("added_floors")) {
      push("added_floors", t("weak.addedFloor"), 140, 70);
    } else if (code.includes("column") || code.includes("short_column")) {
      push("column", t("weak.column"), 48, 150);
    } else if (code.includes("growing") || code.includes("crack")) {
      push("crack", t("weak.crack"), 160, 130);
    } else if (code.includes("heavy_roof") || code.includes("tank")) {
      push("tank", t("weak.tank"), 120, 36);
    }
  }
  if (input.soil === "slope" || input.soil === "fill" || input.soil === "riverbank") {
    push("slope", t("weak.slope"), 200, 240);
  }

  return points.slice(0, 6).map((p, i) => ({ ...p, n: i + 1 }));
}

export function XRayHouse({ input, diagnosis }: XRayHouseProps) {
  const t = useTranslations("result.xray");
  const reduced = useReducedMotion();
  const [shake, setShake] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const titleId = useId();
  const floors = Math.min(5, Math.max(1, input.floors));
  const openGround = input.answers.open_ground_floor === "yes";
  const added = input.answers.added_floors_no_engineer === "yes";
  const tank = input.answers.heavy_roof_or_tank === "yes";
  const slope = input.soil === "slope";
  const neighbor = input.answers.adjacent_different_height === "yes";
  const fill = typologyFill(input.typology);
  const points = weakPointsFromDiagnosis(diagnosis, input, t);
  const floorH = 44;
  const baseY = 230;
  const width = 120;
  const x0 = 60;

  return (
    <section className="space-y-3" aria-labelledby={titleId}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id={titleId} className="text-lg font-semibold">
          {t("title")}
        </h2>
        <Button
          type="button"
          variant="secondary"
          disabled={reduced}
          onClick={() => {
            setShake(true);
            window.setTimeout(() => setShake(false), 1200);
          }}
        >
          {t("shake")}
        </Button>
      </div>
      <p className="text-sm text-[var(--color-ink-muted)]">{t("banner")}</p>

      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_12rem] md:items-start">
        <div className="surface-panel overflow-hidden bg-[var(--color-paper-sunken)] p-3">
        <svg
          role="img"
          aria-labelledby={titleId}
          viewBox="0 0 280 280"
          className={[
            "w-full max-w-md",
            shake && !reduced ? "animate-[xray-sway_0.4s_ease-in-out_3]" : "",
          ].join(" ")}
        >
          <title>{t("title")}</title>
          {slope ? (
            <polygon points="0,260 280,240 280,280 0,280" fill="#6b5b4a" />
          ) : (
            <rect x="0" y="250" width="280" height="30" fill="#6b5b4a" />
          )}
          {neighbor ? (
            <rect
              x="200"
              y={baseY - floorH * 3}
              width="50"
              height={floorH * 3}
              fill="#5c6570"
              opacity="0.7"
            />
          ) : null}
          {Array.from({ length: floors }).map((_, i) => {
            const y = baseY - (i + 1) * floorH;
            const isGround = i === 0;
            const isTop = i === floors - 1;
            const open = isGround && openGround;
            const shade = isTop && added ? "#a89070" : fill;
            return (
              <g key={i}>
                <rect
                  x={x0}
                  y={y}
                  width={width}
                  height={floorH}
                  fill={shade}
                  stroke="#2a3340"
                  strokeWidth="1.5"
                />
                {open ? (
                  <rect
                    x={x0 + 20}
                    y={y + 10}
                    width={width - 40}
                    height={floorH - 10}
                    fill="#1a2230"
                    opacity="0.55"
                  />
                ) : (
                  <rect
                    x={x0 + 40}
                    y={y + 12}
                    width={28}
                    height={22}
                    fill="#cfe3f5"
                    opacity="0.7"
                  />
                )}
                {isTop && added ? (
                  <text
                    x={x0 + width + 6}
                    y={y + 18}
                    fontSize="9"
                    fill="#5a544c"
                  >
                    {t("addedTag")}
                  </text>
                ) : null}
              </g>
            );
          })}
          <polygon
            points={`${x0 - 8},${baseY - floors * floorH} ${x0 + width / 2},${baseY - floors * floorH - 28} ${x0 + width + 8},${baseY - floors * floorH}`}
            fill="#4a5564"
          />
          {tank ? (
            <ellipse
              cx={x0 + width / 2}
              cy={baseY - floors * floorH - 36}
              rx="16"
              ry="10"
              fill="#5b8fa8"
              stroke="#2a3340"
            />
          ) : null}
          {input.cracks.map((c, i) => {
            const y =
              c.element === "foundation_base"
                ? baseY - 8
                : c.element === "column"
                  ? baseY - floorH
                  : baseY - floors * floorH + 20 + i * 8;
            const x = c.element === "column" ? x0 + 8 : x0 + 50 + i * 10;
            return (
              <path
                key={c.id}
                d={`M${x} ${y} l8 12 l-6 10 l10 14`}
                fill="none"
                stroke={
                  diagnosis.level === "red"
                    ? "#b42318"
                    : diagnosis.level === "yellow"
                      ? "#b54708"
                      : "#3b6d11"
                }
                strokeWidth="2"
              />
            );
          })}
          {points.map((p) => (
            <g key={p.id}>
              <circle
                cx={p.x}
                cy={p.y}
                r="11"
                fill="#b42318"
                opacity="0.92"
                className={
                  selected === p.id
                    ? undefined
                    : reduced
                      ? undefined
                      : "animate-pulse"
                }
              />
              <text
                x={p.x}
                y={p.y + 4}
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill="#fff"
              >
                {p.n}
              </text>
              <circle
                cx={p.x}
                cy={p.y}
                r="16"
                fill="transparent"
                className="cursor-pointer"
                onClick={() =>
                  setSelected((cur) => (cur === p.id ? null : p.id))
                }
              >
                <title>{`${p.n}. ${p.label}`}</title>
              </circle>
            </g>
          ))}
        </svg>
        </div>

        <ol className="space-y-2 text-sm">
          <li className="list-none font-semibold text-[var(--color-ink-muted)]">
            {t("weakList")}
          </li>
          {points.length === 0 ? (
            <li className="list-none">{t("noWeak")}</li>
          ) : (
            points.map((p) => (
              <li key={p.id} className="list-none">
                <button
                  type="button"
                  className={[
                    "flex w-full items-start gap-2 text-left underline-offset-2 hover:underline",
                    selected === p.id
                      ? "font-semibold text-[var(--color-brand)]"
                      : "",
                  ].join(" ")}
                  onClick={() =>
                    setSelected((cur) => (cur === p.id ? null : p.id))
                  }
                >
                  <span
                    className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--color-level-red)] text-[10px] font-bold text-white"
                    aria-hidden
                  >
                    {p.n}
                  </span>
                  <span>{p.label}</span>
                </button>
              </li>
            ))
          )}
        </ol>
      </div>
    </section>
  );
}
