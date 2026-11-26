import { readFileSync, readdirSync, statSync } from "fs";
import path from "path";
import { describe, expect, it } from "vitest";

const srcRoot = path.resolve(__dirname, "../../src");

function walk(dir: string, acc: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full, acc);
    else if (/\.(tsx|ts|jsx|js)$/.test(name)) acc.push(full);
  }
  return acc;
}

describe("Nominatim isolation", () => {
  it("browser-facing code never calls nominatim.openstreetmap.org", () => {
    const offenders: string[] = [];
    for (const file of walk(srcRoot)) {
      if (file.includes(`${path.sep}lib${path.sep}geo${path.sep}nominatim.ts`)) {
        continue;
      }
      const src = readFileSync(file, "utf8");
      if (src.includes("nominatim.openstreetmap.org")) {
        offenders.push(path.relative(srcRoot, file));
      }
    }
    expect(offenders).toEqual([]);
  });

  it("nominatim module is server-only", () => {
    const src = readFileSync(
      path.join(srcRoot, "lib/geo/nominatim.ts"),
      "utf8",
    );
    expect(src).toContain('import "server-only"');
  });
});
