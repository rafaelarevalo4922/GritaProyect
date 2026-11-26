import { readFileSync } from "fs";
import path from "path";

type Json = string | number | boolean | null | Json[] | { [k: string]: Json };

/** Namespaces where safety-claim and prediction words are forbidden. */
export const GUARDED_NAMESPACES = ["result", "report", "landing"] as const;

const FORBIDDEN_SAFETY =
  /\b(safe|seguro|segura|certified|certificado|certificada|approved|aprobado|aprobada)\b/gi;

/**
 * Forecast / imminence claims (Epic 19.1 / 20.7).
 * Preparation framing like "ready for the next earthquake?" is allowed
 * because it does not assert timing.
 */
const FORBIDDEN_PREDICTION: RegExp[] = [
  /el\s+pr[oó]ximo\s+terremoto\s+ser[aá]/i,
  /el\s+pr[oó]ximo\s+terremoto\s+viene/i,
  /va\s+a\s+temblar/i,
  /temblar[aá]\s+pronto/i,
  /predecimos\s+el\s+sismo/i,
  /the\s+next\s+earthquake\s+will\b/i,
  /earthquake\s+is\s+coming/i,
  /will\s+strike\s+soon/i,
  /we\s+predict\s+(the\s+)?(quake|earthquake)/i,
];

/** Timing claims that imply a hard guarantee (Epic 20.7 / R41). */
const FORBIDDEN_TIMING: RegExp[] = [
  /garantizado\s+en\s+\d+\s*minutos/i,
  /guaranteed\s+in\s+\d+\s*minutes/i,
  /siempre\s+en\s+menos\s+de\s+\d+\s*minutos/i,
  /always\s+under\s+\d+\s*minutes/i,
];

/** Phrases that contain a forbidden stem but are allowed (honest disclaimers). */
const ALLOWLIST = [
  /no reemplaza/i,
  /does not replace/i,
  /no es un certificado/i,
  /not a certificate/i,
];

function walkStrings(
  obj: Json,
  prefix: string,
  out: { key: string; value: string }[],
) {
  if (typeof obj === "string") {
    out.push({ key: prefix, value: obj });
    return;
  }
  if (obj && typeof obj === "object" && !Array.isArray(obj)) {
    for (const [k, v] of Object.entries(obj)) {
      walkStrings(v, prefix ? `${prefix}.${k}` : k, out);
    }
  }
}

export function findForbidden(
  messages: Record<string, Json>,
): { key: string; match: string }[] {
  const hits: { key: string; match: string }[] = [];
  for (const ns of GUARDED_NAMESPACES) {
    const tree = messages[ns];
    if (!tree) continue;
    const strings: { key: string; value: string }[] = [];
    walkStrings(tree, ns, strings);
    for (const { key, value } of strings) {
      const scrubbed = ALLOWLIST.reduce((s, re) => s.replace(re, " "), value);
      const m = scrubbed.match(FORBIDDEN_SAFETY);
      if (m) hits.push({ key, match: m[0] });
      for (const re of [...FORBIDDEN_PREDICTION, ...FORBIDDEN_TIMING]) {
        const p = scrubbed.match(re);
        if (p) hits.push({ key, match: p[0] });
      }
    }
  }
  return hits;
}

/** True if a raw string would fail prediction rules (unit tests / epic AC). */
export function hasPredictionClaim(text: string): boolean {
  return FORBIDDEN_PREDICTION.some((re) => re.test(text));
}

export function checkCopy(opts?: {
  extraFiles?: { label: string; text: string }[];
}): {
  ok: boolean;
  hits: { locale: string; key: string; match: string }[];
} {
  const hits: { locale: string; key: string; match: string }[] = [];
  for (const locale of ["es", "en"] as const) {
    const file = path.join(process.cwd(), "src/messages", `${locale}.json`);
    const messages = JSON.parse(readFileSync(file, "utf8")) as Record<
      string,
      Json
    >;
    for (const h of findForbidden(messages)) {
      hits.push({ locale, ...h });
    }
  }
  const defaultExtras: { label: string; text: string }[] = [];
  try {
    const devpost = path.join(process.cwd(), "docs", "DEVPOST.md");
    defaultExtras.push({
      label: "docs/DEVPOST.md",
      text: readFileSync(devpost, "utf8"),
    });
  } catch {
    // optional
  }
  for (const extra of [...defaultExtras, ...(opts?.extraFiles ?? [])]) {
    for (const re of [...FORBIDDEN_PREDICTION, ...FORBIDDEN_TIMING]) {
      const p = extra.text.match(re);
      if (p) {
        hits.push({ locale: "file", key: extra.label, match: p[0] });
      }
    }
  }
  return { ok: hits.length === 0, hits };
}

const invokedDirectly = process.argv[1]?.includes("copy-check");
if (invokedDirectly) {
  const result = checkCopy();
  if (!result.ok) {
    console.error("copy:check failed:");
    for (const h of result.hits) {
      console.error(`  [${h.locale}] ${h.key} → forbidden "${h.match}"`);
    }
    process.exit(1);
  }
  console.log("copy:check passed");
}
