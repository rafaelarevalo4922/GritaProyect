import { ruleCardSchema, type RuleCard } from "./rule-card-schema";

/**
 * Minimal YAML frontmatter parser for rule cards.
 * Supports: null, booleans, numbers, quoted/unquoted strings, JSON literals.
 */
function parseYamlValue(raw: string): unknown {
  const v = raw.trim();
  if (v === "null" || v === "~") return null;
  if (v === "true") return true;
  if (v === "false") return false;
  if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
  if (
    (v.startsWith("{") && v.endsWith("}")) ||
    (v.startsWith("[") && v.endsWith("]"))
  ) {
    return JSON.parse(v);
  }
  if (
    (v.startsWith('"') && v.endsWith('"')) ||
    (v.startsWith("'") && v.endsWith("'"))
  ) {
    return JSON.parse(v.includes('"') ? v : `"${v.slice(1, -1)}"`);
  }
  return v;
}

export function parseFrontMatter(raw: string): {
  data: Record<string, unknown>;
  content: string;
} {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    throw new Error("Missing YAML front matter (--- ... ---)");
  }
  const data: Record<string, unknown> = {};
  for (const line of match[1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const idx = line.indexOf(":");
    if (idx < 0) continue;
    const key = line.slice(0, idx).trim();
    data[key] = parseYamlValue(line.slice(idx + 1));
  }
  return { data, content: match[2].trim() };
}

export function parseRuleCard(
  filePath: string,
  raw: string,
): { card: RuleCard; body: string } {
  let data: Record<string, unknown>;
  let content: string;
  try {
    ({ data, content } = parseFrontMatter(raw));
  } catch (err) {
    throw new Error(
      `${filePath}: ${err instanceof Error ? err.message : "parse failed"}`,
    );
  }
  const parsed = ruleCardSchema.safeParse(data);
  if (!parsed.success) {
    const detail = parsed.error.issues
      .map((i) => `${i.path.join(".") || "(root)"}: ${i.message}`)
      .join("; ");
    throw new Error(`${filePath}: ${detail}`);
  }
  return { card: parsed.data, body: content };
}
