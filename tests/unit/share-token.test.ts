import { readFileSync, readdirSync, statSync } from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import type { Diagnosis } from "@/domain/types";
import {
  assertNoExactCoords,
  payloadFromSharedRow,
  randomShareToken,
} from "@/lib/report/share";

const diagnosis: Diagnosis = {
  level: "yellow",
  riskIndex: 42,
  reasons: [{ code: "typology_base", contribution: 30, params: {} }],
  recommendations: [
    { code: "engineer_review", urgency: "month", because: "level.yellow" },
  ],
  redFlags: [],
  configVersion: "abc",
};

describe("report share tokens (DB)", () => {
  it("issues opaque tokens with ≥128 bits of entropy", () => {
    const a = randomShareToken();
    const b = randomShareToken();
    expect(a).not.toBe(b);
    expect(a.length).toBeGreaterThanOrEqual(22);
    expect(a).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it("maps get_shared_report rows without coordinates", () => {
    const payload = payloadFromSharedRow({
      level: "yellow",
      risk_index: 42,
      diagnosis,
      city: "Lima",
      country_code: "PE",
      completed_at: "2026-11-24T12:00:00.000Z",
      config_version: "abc",
    });
    expect(payload?.city).toBe("Lima");
    expect(payload?.level).toBe("yellow");
    expect(assertNoExactCoords(payload!)).toBe(true);
  });

  it("src contains no in-memory HMAC share helpers", () => {
    const share = readFileSync(
      path.join(process.cwd(), "src/lib/report/share.ts"),
      "utf8",
    );
    expect(share).not.toMatch(
      /createHmac|createShareToken|revokeShareToken|isShareRevoked|verifyShareToken/,
    );
    const srcRoot = path.join(process.cwd(), "src");
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const full = path.join(dir, name);
        if (statSync(full).isDirectory()) walk(full);
        else if (/\.(ts|tsx)$/.test(name)) files.push(full);
      }
    };
    walk(srcRoot);
    const offenders = files.filter((f) => {
      const text = readFileSync(f, "utf8");
      return /createShareToken|verifyShareToken|revokeShareToken|isShareRevoked/.test(
        text,
      );
    });
    expect(offenders).toEqual([]);
  });
});
