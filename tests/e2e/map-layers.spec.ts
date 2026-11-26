import { test, expect } from "@playwright/test";
import path from "node:path";

const OUT = path.join(process.cwd(), "docs", "media", "map-layers");

async function shot(
  page: import("@playwright/test").Page,
  name: string,
  width: number,
  height: number,
) {
  await page.setViewportSize({ width, height });
  await page.waitForTimeout(800);
  await page.screenshot({
    path: path.join(OUT, `${name}-${width}.png`),
    fullPage: false,
  });
}

test.describe("map layer screenshots", () => {
  test("landing clean / homes + community both layers", async ({ page }) => {
    test.setTimeout(90_000);

    await page.goto("/es");
    await expect(page.getByTestId("vulnerability-map")).toBeVisible({
      timeout: 30_000,
    });
    await page.getByTestId("vulnerability-map").scrollIntoViewIfNeeded();

    // Clean view
    await page.getByRole("button", { name: /Vista limpia|Clean view/i }).click();
    await shot(page, "landing-clean", 390, 844);
    await shot(page, "landing-clean", 1280, 800);

    // Homes layer only (default intent)
    await page.getByTestId("toggle-homes").click();
    await expect(page.getByTestId("map-legend").getByTestId("sample-data-badge")).toBeVisible();
    await shot(page, "landing-homes", 390, 844);
    await shot(page, "landing-homes", 1280, 800);

    // Community map Lima both layers
    await page.goto("/es/map");
    await expect(page.getByTestId("vulnerability-map")).toBeVisible({
      timeout: 30_000,
    });
    await page.getByTestId("city-switcher").selectOption("lima");
    await page.getByTestId("toggle-homes").evaluate((btn) => {
      if (btn.getAttribute("aria-pressed") !== "true") (btn as HTMLButtonElement).click();
    });
    await page.getByTestId("toggle-hazard").evaluate((btn) => {
      if (btn.getAttribute("aria-pressed") !== "true") (btn as HTMLButtonElement).click();
    });
    await page.waitForTimeout(1000);
    await shot(page, "community-lima-both", 390, 844);
    await shot(page, "community-lima-both", 1280, 800);

    // Legend deuteranopia simulation
    const legend = page.getByTestId("map-legend");
    await legend.evaluate((el) => {
      (el as HTMLElement).style.filter =
        "grayscale(0.2) sepia(0.35) hue-rotate(-15deg) saturate(0.7)";
    });
    await legend.screenshot({
      path: path.join(OUT, "legend-deuteranopia.png"),
    });

    // Cochabamba both layers
    await page.getByTestId("city-switcher").selectOption("cochabamba");
    await page.waitForTimeout(1200);
    await shot(page, "community-cochabamba-both", 390, 844);
    await shot(page, "community-cochabamba-both", 1280, 800);

    // Regional LatAm view
    await page.getByTestId("city-switcher").selectOption("all");
    await page.waitForTimeout(1200);
    await shot(page, "community-latam-all", 1280, 800);
  });
});
