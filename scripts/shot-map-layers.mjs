import { chromium } from '@playwright/test';
import path from 'node:path';
import fs from 'node:fs';

const OUT = path.join(process.cwd(), 'docs/media/map-layers');
fs.mkdirSync(OUT, { recursive: true });
const BASE = process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:3000';

async function shot(page, name, width, height) {
  await page.setViewportSize({ width, height });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(OUT, `${name}-${width}.png`), fullPage: false });
  console.log('wrote', name, width);
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
page.on('console', (m) => {
  if (m.type() === 'error') console.log('CONSOLE', m.text());
});

await page.goto(`${BASE}/es`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(2500);
await page.screenshot({ path: path.join(OUT, 'debug-landing.png'), fullPage: true });
const map = page.getByTestId('vulnerability-map');
console.log('map count', await map.count());
if (await map.count()) {
  await map.first().scrollIntoViewIfNeeded();
} else {
  await page.getByText(/Señal del barrio|Neighborhood signal/i).scrollIntoViewIfNeeded();
  await page.waitForTimeout(3000);
  console.log('map count after scroll', await map.count());
}
await map.first().waitFor({ state: 'visible', timeout: 45000 });
await map.first().scrollIntoViewIfNeeded();

await page.getByRole('button', { name: /Vista limpia|Clean view/i }).click();
await shot(page, 'landing-clean', 390, 844);
await shot(page, 'landing-clean', 1280, 800);

await page.getByTestId('toggle-homes').click();
await page.getByTestId('map-legend').getByTestId('sample-data-badge').waitFor();
await shot(page, 'landing-homes', 390, 844);
await shot(page, 'landing-homes', 1280, 800);

await page.goto(`${BASE}/es/map`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.getByTestId('vulnerability-map').waitFor({ timeout: 45000 });
await page.getByTestId('city-switcher').selectOption('lima');
const homes = page.getByTestId('toggle-homes');
const hazard = page.getByTestId('toggle-hazard');
if ((await homes.getAttribute('aria-pressed')) !== 'true') await homes.click();
if ((await hazard.getAttribute('aria-pressed')) !== 'true') await hazard.click();
await page.waitForTimeout(1500);
await shot(page, 'community-lima-both', 390, 844);
await shot(page, 'community-lima-both', 1280, 800);

const legend = page.getByTestId('map-legend');
await legend.evaluate((el) => {
  el.style.filter = 'grayscale(0.2) sepia(0.35) hue-rotate(-15deg) saturate(0.7)';
});
await legend.screenshot({ path: path.join(OUT, 'legend-deuteranopia.png') });
console.log('wrote legend-deuteranopia');

await page.getByTestId('city-switcher').selectOption('cochabamba');
await page.waitForTimeout(1600);
await shot(page, 'community-cochabamba-both', 390, 844);
await shot(page, 'community-cochabamba-both', 1280, 800);

await page.getByTestId('city-switcher').selectOption('all');
await page.waitForTimeout(1600);
await shot(page, 'community-latam-all', 1280, 800);

await browser.close();
console.log('done');
