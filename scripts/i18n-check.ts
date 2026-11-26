import { readFileSync } from "fs";
import path from "path";

type Json = string | number | boolean | null | Json[] | { [k: string]: Json };

function flatten(obj: Json, prefix = ""): string[] {
  if (obj === null || typeof obj !== "object" || Array.isArray(obj)) {
    return prefix ? [prefix] : [];
  }
  return Object.entries(obj).flatMap(([key, value]) => {
    const next = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      return flatten(value, next);
    }
    return [next];
  });
}

function load(locale: string): Record<string, Json> {
  const file = path.join(process.cwd(), "src/messages", `${locale}.json`);
  return JSON.parse(readFileSync(file, "utf8")) as Record<string, Json>;
}

export function diffKeys(a: string[], b: string[]): {
  missingInB: string[];
  missingInA: string[];
} {
  const setA = new Set(a);
  const setB = new Set(b);
  return {
    missingInB: a.filter((k) => !setB.has(k)),
    missingInA: b.filter((k) => !setA.has(k)),
  };
}

export function checkI18nParity(): {
  ok: boolean;
  missingInEn: string[];
  missingInEs: string[];
  keyCount: number;
} {
  const es = flatten(load("es")).sort();
  const en = flatten(load("en")).sort();
  const { missingInB, missingInA } = diffKeys(es, en);
  return {
    ok: missingInB.length === 0 && missingInA.length === 0,
    missingInEn: missingInB,
    missingInEs: missingInA,
    keyCount: es.length,
  };
}

const invokedDirectly = process.argv[1]?.includes("i18n-check");
if (invokedDirectly) {
  const result = checkI18nParity();
  if (!result.ok) {
    console.error("i18n:check failed — key mismatch between es.json and en.json");
    if (result.missingInEn.length) {
      console.error("Missing in en:", result.missingInEn.join(", "));
    }
    if (result.missingInEs.length) {
      console.error("Missing in es:", result.missingInEs.join(", "));
    }
    process.exit(1);
  }
  console.log(`i18n:check passed (${result.keyCount} keys)`);
}
