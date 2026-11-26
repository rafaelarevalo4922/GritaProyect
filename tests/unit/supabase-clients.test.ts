import { readFileSync, readdirSync, statSync } from "fs";
import path from "path";
import { describe, expect, it } from "vitest";

const root = path.resolve(__dirname, "../..");

function walk(dir: string, acc: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === ".next" || name === ".git") continue;
    const full = path.join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walk(full, acc);
    else if (/\.(ts|tsx|js|jsx|mjs|cjs)$/.test(name)) acc.push(full);
  }
  return acc;
}

describe("supabase client isolation", () => {
  it("admin module is marked server-only and uses the service-role env var", () => {
    const admin = readFileSync(
      path.join(root, "src/lib/supabase/admin.ts"),
      "utf8",
    );
    expect(admin).toContain('import "server-only"');
    expect(admin).toContain("SUPABASE_SERVICE_ROLE_KEY");
  });

  it("browser and server session clients never reference the service-role key", () => {
    const browser = readFileSync(
      path.join(root, "src/lib/supabase/browser.ts"),
      "utf8",
    );
    const server = readFileSync(
      path.join(root, "src/lib/supabase/server.ts"),
      "utf8",
    );
    expect(browser).not.toContain("SUPABASE_SERVICE_ROLE_KEY");
    expect(server).not.toContain("SUPABASE_SERVICE_ROLE_KEY");
    expect(browser).toContain("NEXT_PUBLIC_SUPABASE_ANON_KEY");
    expect(server).toContain("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  });

  it("no Client Component or app page imports the admin client", () => {
    const files = walk(path.join(root, "src")).filter(
      (f) => !f.endsWith(`${path.sep}admin.ts`),
    );
    const offenders = files.filter((file) => {
      const src = readFileSync(file, "utf8");
      return (
        src.includes("lib/supabase/admin") ||
        src.includes("@/lib/supabase/admin")
      );
    });
    expect(offenders).toEqual([]);
  });
});
