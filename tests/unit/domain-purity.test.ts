import { readFileSync, readdirSync, statSync } from "fs";
import path from "path";
import { describe, expect, it } from "vitest";

const domainRoot = path.resolve(__dirname, "../../src/domain");

function walk(dir: string, acc: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full, acc);
    else if (/\.tsx?$/.test(name)) acc.push(full);
  }
  return acc;
}

describe("domain purity", () => {
  it("only imports from src/domain or zod", () => {
    const offenders: string[] = [];
    for (const file of walk(domainRoot)) {
      const src = readFileSync(file, "utf8");
      const imports = [...src.matchAll(/from\s+["']([^"']+)["']/g)].map(
        (m) => m[1],
      );
      for (const spec of imports) {
        const ok =
          spec === "zod" ||
          spec.startsWith("./") ||
          spec.startsWith("../") ||
          spec.startsWith("@/domain/");
        if (!ok) offenders.push(`${path.relative(domainRoot, file)} → ${spec}`);
      }
    }
    expect(offenders).toEqual([]);
  });
});
