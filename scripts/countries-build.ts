/**
 * Compile `.kiro/specs/countries/*.md` → `config/countries/<cc>.json`.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "fs";
import path from "path";
import { parseFrontMatter } from "./lib/parse-rule-card";
import { countryCardSchema } from "./lib/country-card-schema";

const ROOT = process.cwd();
const DIR = path.join(ROOT, ".kiro", "specs", "countries");
const OUT = path.join(ROOT, "config", "countries");
const CHECK = process.argv.includes("--check");

function stable(value: unknown): string {
  return `${JSON.stringify(value, null, 2)}\n`;
}

function writeOrCheck(file: string, contents: string): boolean {
  if (CHECK) {
    if (!existsSync(file)) {
      console.error(`countries:check missing ${file}`);
      return false;
    }
    if (readFileSync(file, "utf8") !== contents) {
      console.error(`countries:check drift ${file}`);
      return false;
    }
    return true;
  }
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, contents, "utf8");
  return true;
}

function main() {
  const files = readdirSync(DIR).filter((f) => f.endsWith(".md")).sort();
  let ok = true;
  for (const file of files) {
    const full = path.join(DIR, file);
    const { data } = parseFrontMatter(readFileSync(full, "utf8"));
    const parsed = countryCardSchema.safeParse(data);
    if (!parsed.success) {
      console.error(
        `${full}:`,
        parsed.error.issues.map((i) => i.message).join("; "),
      );
      ok = false;
      continue;
    }
    const c = parsed.data;
    const cities: Record<
      string,
      { hazardLevel: 1 | 2 | 3 | 4; lat: number; lng: number }
    > = {};
    for (const city of c.cities) {
      cities[city.name] = {
        hazardLevel: city.hazardLevel,
        lat: city.lat,
        lng: city.lng,
      };
    }
    const json = {
      version: "0.1.0",
      verified: Boolean(c.reviewedBy),
      reviewedBy: c.reviewedBy,
      sources: [c.source],
      note: c.reviewedBy
        ? "Reviewed country card"
        : "Placeholder values pending review by a civil engineer",
      countryCode: c.countryCode,
      name: c.name,
      civilDefenseUrl: c.civilDefenseUrl,
      currency: c.currency,
      localeDefault: c.localeDefault,
      cities,
    };
    ok =
      writeOrCheck(path.join(OUT, `${c.id}.json`), stable(json)) && ok;
  }
  console.log(
    `${CHECK ? "countries:check" : "countries:build"} ${files.length} cards ${ok ? "OK" : "FAIL"}`,
  );
  if (!ok) process.exit(1);
}

main();
