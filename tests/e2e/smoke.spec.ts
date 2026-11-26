import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("landing and demo", () => {
  test("landing loads brand + primary CTA", async ({ page }) => {
    await page.goto("/es");
    await expect(page.getByText("Grieta").first()).toBeVisible();
    await expect(
      page.getByRole("heading", {
        name: /casa está lista|home ready/i,
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Empezar|Start my check/i }).first(),
    ).toBeVisible();
  });

  test("demo path reaches a result", async ({ page }) => {
    await page.goto("/es/demo");
    await expect(page).toHaveURL(/\/es\/result\//, { timeout: 30_000 });
    await expect(page.getByText(/Demo data|Datos de demo/i)).toBeVisible();
    await expect(page.getByText(/Rojo|Red/i).first()).toBeVisible();
  });

  test("demo result has no raw snake_case tokens in visible text", async ({
    page,
  }) => {
    await page.goto("/es/demo");
    await expect(page).toHaveURL(/\/es\/result\//, { timeout: 30_000 });
    await expect(page.getByRole("heading").first()).toBeVisible();
    const text = await page.locator("main").innerText();
    const snake = text.match(
      /\b(?:level\.red|red_flag\.|modifier\.|[a-z]+(?:_[a-z0-9]+){2,})\b/g,
    );
    expect(snake ?? [], `raw codes: ${(snake ?? []).join(", ")}`).toEqual([]);
  });

  test("language switch keeps path", async ({ page }) => {
    await page.goto("/es/map");
    await page.getByRole("link", { name: /Switch to English|Cambiar a inglés/i }).click();
    await expect(page).toHaveURL(/\/en\/map/);
  });
});

test.describe("map and institutions", () => {
  test("map shows city switcher and legend", async ({ page }) => {
    await page.goto("/es/map");
    await expect(
      page.getByRole("heading", { name: /Mapa comunitario|Community map/i }),
    ).toBeVisible();
    await expect(page.getByText(/OpenStreetMap/i).first()).toBeVisible({
      timeout: 15_000,
    });
  });

  test("institutions is gated behind feature flag", async ({ page }) => {
    const res = await page.goto("/es/institutions");
    // Default demo flags hide institutional view (404).
    expect(res?.status()).toBe(404);
  });
});

test.describe("accessibility smoke", () => {
  for (const path of ["/es", "/es/map", "/es/settings", "/es/privacy"] as const) {
    test(`axe: ${path}`, async ({ page }) => {
      await page.goto(path);
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa"])
        .analyze();
      const serious = results.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical",
      );
      expect(serious, JSON.stringify(serious, null, 2)).toEqual([]);
    });
  }
});
