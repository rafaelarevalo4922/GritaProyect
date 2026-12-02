"use client";

import { useId, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import type { AssessmentInput, Diagnosis } from "@/domain/types";
import { Button } from "@/components/ui/button";

type WeakPoint = {
  id: string;
  label: string;
  ghostName: string;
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

type Layout = {
  floors: number;
  added: boolean;
  floorH: number;
  baseY: number;
  width: number;
  x0: number;
  topY: number;
  roofPeakY: number;
  tankCy: number;
};

function layoutFromInput(input: AssessmentInput): Layout {
  const floors = Math.min(5, Math.max(1, input.floors));
  // Added floor only makes sense with 2+ storeys (top storey was piled on).
  const added =
    floors >= 2 && input.answers.added_floors_no_engineer === "yes";
  const floorH = 48;
  const baseY = 248;
  const width = 124;
  const x0 = 78;
  const topY = baseY - floors * floorH;
  const roofPeakY = topY - 26;
  const tankCy = roofPeakY - 8;
  return { floors, added, floorH, baseY, width, x0, topY, roofPeakY, tankCy };
}

function weakPointsFromDiagnosis(
  diagnosis: Diagnosis,
  input: AssessmentInput,
  layout: Layout,
  t: (key: string) => string,
  tGhost: (key: string) => string,
): WeakPoint[] {
  const points: Omit<WeakPoint, "n">[] = [];
  const codes = [
    ...diagnosis.redFlags.map((f) => f.code),
    ...diagnosis.reasons.map((r) => r.code),
  ];
  const seen = new Set<string>();
  const { floors, added, floorH, baseY, width, x0, topY, tankCy } = layout;
  const midX = x0 + width / 2;

  const push = (
    key: string,
    label: string,
    ghostName: string,
    x: number,
    y: number,
  ) => {
    if (seen.has(key)) return;
    seen.add(key);
    points.push({ id: key, label, ghostName, x, y });
  };

  for (const code of codes) {
    if (code.includes("open_ground")) {
      push(
        "open_ground",
        t("weak.openGround"),
        tGhost("openGround"),
        midX,
        baseY - floorH * 0.45,
      );
    } else if (code.includes("added_floors") && added) {
      push(
        "added_floors",
        t("weak.addedFloor"),
        tGhost("addedFloor"),
        midX,
        topY + floorH * 0.45,
      );
    } else if (code.includes("column") || code.includes("short_column")) {
      push(
        "column",
        t("weak.column"),
        tGhost("column"),
        x0 + 14,
        baseY - floorH * Math.min(floors, 2) * 0.55,
      );
    } else if (code.includes("growing") || code.includes("crack")) {
      push(
        "crack",
        t("weak.crack"),
        tGhost("crack"),
        midX + 18,
        topY + floorH * Math.max(1, floors - 1) * 0.35,
      );
    } else if (code.includes("heavy_roof") || code.includes("tank")) {
      push(
        "tank",
        t("weak.tank"),
        tGhost("tank"),
        midX + 22,
        tankCy,
      );
    }
  }
  if (input.soil === "slope" || input.soil === "fill" || input.soil === "riverbank") {
    push("slope", t("weak.slope"), tGhost("slope"), x0 + width + 28, baseY - 6);
  }

  return points.slice(0, 6).map((p, i) => ({ ...p, n: i + 1 }));
}

function GhostSprite({
  x,
  y,
  label,
  delay,
}: {
  x: number;
  y: number;
  label: string;
  delay: number;
}) {
  return (
    <g
      className="grieta-xray-ghost"
      style={{ animationDelay: `${delay}ms` }}
      transform={`translate(${x - 18}, ${y - 28})`}
    >
      <ellipse cx="18" cy="16" rx="14" ry="16" fill="#f4f0e8" opacity="0.95" />
      <path
        d="M4 18 Q4 34 10 34 Q14 28 18 34 Q22 28 26 34 Q32 34 32 18"
        fill="#f4f0e8"
        opacity="0.95"
      />
      <circle cx="13" cy="14" r="2" fill="#1a2230" />
      <circle cx="23" cy="14" r="2" fill="#1a2230" />
      <path
        d="M13 21 Q18 24 23 21"
        fill="none"
        stroke="#1a2230"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <text
        x="18"
        y="-6"
        textAnchor="middle"
        fontSize="8"
        fontWeight="600"
        fill="#f4f0e8"
      >
        {label}
      </text>
    </g>
  );
}

export function XRayHouse({ input, diagnosis }: XRayHouseProps) {
  const t = useTranslations("result.xray");
  const reduced = useReducedMotion();
  const [shake, setShake] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const titleId = useId();
  const layout = useMemo(() => layoutFromInput(input), [input]);
  const {
    floors,
    added,
    floorH,
    baseY,
    width,
    x0,
    topY,
    roofPeakY,
    tankCy,
  } = layout;
  const openGround = input.answers.open_ground_floor === "yes";
  const tank = input.answers.heavy_roof_or_tank === "yes";
  const slope = input.soil === "slope";
  const neighbor = input.answers.adjacent_different_height === "yes";
  const fill = typologyFill(input.typology);
  const points = useMemo(
    () =>
      weakPointsFromDiagnosis(
        diagnosis,
        input,
        layout,
        t,
        (key) => t(`ghost.${key}`),
      ),
    [diagnosis, input, layout, t],
  );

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
            window.setTimeout(() => setShake(false), 1800);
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
                x="214"
                y={baseY - floorH * 3}
                width="48"
                height={floorH * 3}
                fill="#5c6570"
                opacity="0.55"
              />
            ) : null}
            {Array.from({ length: floors }).map((_, i) => {
              const y = baseY - (i + 1) * floorH;
              const isGround = i === 0;
              const isTop = i === floors - 1;
              const isAddedTop = isTop && added;
              // Added storey sits on top of the house (slightly inset), never beside it.
              const w = isAddedTop ? width - 18 : width;
              const x = isAddedTop ? x0 + 9 : x0;
              const open = isGround && openGround;
              const shade = isAddedTop ? "#c4a882" : fill;
              return (
                <g key={i}>
                  <rect
                    x={x}
                    y={y}
                    width={w}
                    height={floorH}
                    fill={shade}
                    stroke="#2a3340"
                    strokeWidth="1.5"
                    strokeDasharray={isAddedTop ? "5 3" : undefined}
                  />
                  {open ? (
                    <rect
                      x={x + 18}
                      y={y + 12}
                      width={w - 36}
                      height={floorH - 12}
                      fill="#1a2230"
                      opacity="0.55"
                    />
                  ) : (
                    <rect
                      x={x + w * 0.35}
                      y={y + 14}
                      width={26}
                      height={20}
                      fill="#cfe3f5"
                      opacity="0.7"
                    />
                  )}
                  {isAddedTop ? (
                    <text
                      x={x + w / 2}
                      y={y + 14}
                      textAnchor="middle"
                      fontSize="8"
                      fontWeight="700"
                      fill="#5a4634"
                    >
                      {t("addedTag")}
                    </text>
                  ) : null}
                </g>
              );
            })}
            <polygon
              points={`${x0 - 6},${topY} ${x0 + width / 2},${roofPeakY} ${x0 + width + 6},${topY}`}
              fill="#4a5564"
            />
            {tank ? (
              <g>
                <ellipse
                  cx={x0 + width / 2}
                  cy={tankCy}
                  rx="15"
                  ry="9"
                  fill="#5b8fa8"
                  stroke="#2a3340"
                />
                <rect
                  x={x0 + width / 2 - 3}
                  y={tankCy - 14}
                  width="6"
                  height="6"
                  fill="#3d6a7e"
                />
              </g>
            ) : null}
            {input.cracks.map((c, i) => {
              const y =
                c.element === "foundation_base"
                  ? baseY - 8
                  : c.element === "column"
                    ? baseY - floorH
                    : topY + 18 + i * 8;
              const x = c.element === "column" ? x0 + 8 : x0 + 46 + i * 10;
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
            {shake && !reduced
              ? points.map((p, i) => (
                  <GhostSprite
                    key={`ghost-${p.id}`}
                    x={p.x}
                    y={p.y}
                    label={p.ghostName}
                    delay={i * 120}
                  />
                ))
              : null}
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
