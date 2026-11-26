import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { executableInlineJavaScriptBytes } from '../support/javascript-budget';

for (const path of ['/', '/privacidad']) {
  test(`sin violaciones axe en ${path}`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  });
}

test('sin scroll horizontal en 360px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('JS total transferido ≤ 15 KB', async ({ page }) => {
  const scriptBodies: Promise<number>[] = [];
  page.on('response', (response) => {
    if (response.request().resourceType() === 'script') {
      scriptBodies.push(response.body().then((body) => body.length));
    }
  });
  await page.goto('/');
  await page.waitForLoadState('networkidle');

  const externalBytes = (await Promise.all(scriptBodies)).reduce(
    (total, bytes) => total + bytes,
    0,
  );
  const inlineBytes = executableInlineJavaScriptBytes(await page.content());
  expect(externalBytes + inlineBytes).toBeLessThanOrEqual(15 * 1024);
});
