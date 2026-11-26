import { expect, test } from '@playwright/test';

const viewports = [
  { name: 'mobile.png', width: 360, height: 740 },
  { name: 'tablet.png', width: 768, height: 900 },
  { name: 'desktop.png', width: 1280, height: 800 },
] as const;

for (const viewport of viewports) {
  test(`captura ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveScreenshot(viewport.name, {
      fullPage: true,
      maxDiffPixelRatio: 0.03,
      threshold: 0.2,
    });
  });
}
