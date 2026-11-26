/**
 * Capture Epic 22 screenshots into docs/media/epic-22/
 * Usage: node scripts/epic22-screenshots.mjs  (expects npm run dev on :3000)
 */
import { chromium } from "@playwright/test";
import { mkdirSync } from "fs";
import path from "path";

const BASE = process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3000";
const OUT = path.join(process.cwd(), "docs", "media", "epic-22");
mkdirSync(OUT, { recursive: true });

async function seedResult(page, { city, countryCode, lat, lng, template }) {
  const res = await page.request.post(`${BASE}/api/demo/start`, {
    data: { template },
  });
  const json = await res.json();
  if (!json.ok) throw new Error(`demo start failed: ${JSON.stringify(json)}`);
  const stored = {
    input: json.input,
    diagnosis: json.diagnosis,
    city,
    countryCode,
    hazardAttribution:
      countryCode === "PE"
        ? "E.030-2018 Zona 4"
        : "Bolivia zoning (unverified)",
    lat,
    lng,
  };
  await page.addInitScript((payload) => {
    sessionStorage.setItem("grieta.lastDiagnosis", JSON.stringify(payload));
    sessionStorage.setItem("grieta.isDemo", "1");
  }, stored);
  await page.goto(`${BASE}/en/result/demo-${template}`);
  await page.waitForSelector('[data-testid="zone-history"]', { timeout: 30_000 });
}

async function shot(page, testId, file) {
  const el = page.locator(`[data-testid="${testId}"]`).first();
  await el.waitFor({ state: "visible", timeout: 30_000 });
  await el.screenshot({ path: path.join(OUT, file) });
  console.log("wrote", file);
}

async function main() {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
  });
  const page = await context.newPage();

  // Lima result sections
  await seedResult(page, {
    city: "Lima",
    countryCode: "PE",
    lat: -12.046,
    lng: -77.043,
    template: "lima",
  });
  await page.waitForSelector('[data-testid="recurrence"]', { timeout: 30_000 });
  await page.waitForSelector('[data-testid="scenario-impact"]', {
    timeout: 30_000,
  });
  await page.waitForSelector('[data-testid="tsunami-section"]', {
    timeout: 30_000,
  });
  await shot(page, "zone-history", "lima-zone-history.png");
  await shot(page, "recurrence", "lima-recurrence.png");
  await shot(page, "scenario-impact", "lima-scenario-impact.png");
  await shot(page, "tsunami-section", "lima-tsunami.png");

  // Cochabamba — history + no tsunami
  await seedResult(page, {
    city: "Cochabamba",
    countryCode: "BO",
    lat: -17.3895,
    lng: -66.1568,
    template: "cochabamba",
  });
  await shot(page, "zone-history", "cochabamba-zone-history.png");
  await shot(page, "recurrence", "cochabamba-recurrence.png");
  const tsunami = await page.locator('[data-testid="tsunami-section"]').count();
  if (tsunami !== 0) {
    console.warn("WARN: tsunami section unexpectedly visible for Cochabamba");
  } else {
    console.log("ok: no tsunami for Cochabamba");
  }

  async function captureMap(width, height, file) {
    await page.setViewportSize({ width, height });
    await page.goto(`${BASE}/en/map`);
    await page.waitForSelector('[data-testid="vulnerability-map"]', {
      timeout: 30_000,
    });
    await page.waitForSelector('[data-testid="map-legend"]', {
      timeout: 30_000,
    });
    // Ensure both layers on
    const vuln = page.getByRole("button", { name: /Vulnerability layer/i });
    const haz = page.getByRole("button", { name: /Hazard layer/i });
    if ((await vuln.getAttribute("aria-pressed")) !== "true") await vuln.click();
    if ((await haz.getAttribute("aria-pressed")) !== "true") await haz.click();
    await page.waitForTimeout(2000);
    await page.locator('[data-testid="map-legend"]').scrollIntoViewIfNeeded();
    const mapBox = await page.locator('[data-testid="vulnerability-map"]').boundingBox();
    const legendBox = await page.locator('[data-testid="map-legend"]').boundingBox();
    if (mapBox && legendBox) {
      const x = Math.min(mapBox.x, legendBox.x);
      const y = Math.min(mapBox.y, legendBox.y) - 80;
      const w = Math.max(mapBox.width, legendBox.width);
      const h = legendBox.y + legendBox.height - y + 20;
      await page.screenshot({
        path: path.join(OUT, file),
        clip: {
          x: Math.max(0, x),
          y: Math.max(0, y),
          width: Math.min(width - 8, w + 16),
          height: Math.min(height - 8, h),
        },
      });
    } else {
      await page.screenshot({ path: path.join(OUT, file), fullPage: false });
    }
    console.log("wrote", file);
  }

  await captureMap(1280, 900, "map-1280.png");
  await captureMap(390, 900, "map-390.png");


  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
