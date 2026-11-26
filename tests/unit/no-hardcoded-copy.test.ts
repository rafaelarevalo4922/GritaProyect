import { readFileSync, readdirSync, statSync } from "fs";
import path from "path";
import { describe, expect, it } from "vitest";

const root = path.resolve(__dirname, "../../src/components");

/** Obvious user-facing English/Spanish literals that should live in messages. */
const FORBIDDEN_LITERALS = [
  /"[^"]*\b(Start my check|See a demo|Home|Check|Map|Pros|Close|Loading|Green|Yellow|Red)\b[^"]*"/,
  /"[^"]*\b(Empezar|Revisión|Cerrar|Cargando|Verde|Amarillo|Rojo)\b[^"]*"/,
];

function walk(dir: string, acc: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full, acc);
    else if (/\.(tsx|ts)$/.test(name)) acc.push(full);
  }
  return acc;
}

describe("no hard-coded user-facing copy in components", () => {
  it("avoids common UI literals (use next-intl / props instead)", () => {
    const offenders: string[] = [];
    for (const file of walk(root)) {
      // Brand wordmark / mascot name are product names, not locale copy.
      if (file.includes(`${path.sep}brand${path.sep}`)) continue;
      const src = readFileSync(file, "utf8");
      for (const re of FORBIDDEN_LITERALS) {
        if (re.test(src)) {
          offenders.push(path.relative(root, file));
          break;
        }
      }
    }
    expect(offenders).toEqual([]);
  });
});
