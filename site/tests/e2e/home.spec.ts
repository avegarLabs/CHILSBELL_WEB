import { test, expect } from '@playwright/test';

test('head tiene título, descripción, OG y JSON-LD Dentist', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Clínica estomatológica CHILSBEL · Odontología general y estética');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /WhatsApp/);
  await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);
  const ld = JSON.parse(await page.locator('script[type="application/ld+json"]').innerText());
  expect(ld['@type']).toBe('Dentist');
});

test('el enlace "Saltar al contenido" lleva a main', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Saltar al contenido' });
  await expect(skip).toBeFocused();
  await expect(skip).toHaveAttribute('href', '#main');
});

test('no carga Tailwind CDN ni imágenes de Stitch', async ({ page }) => {
  const external: string[] = [];
  page.on('request', (r) => {
    const u = r.url();
    if (u.includes('cdn.tailwindcss.com') || u.includes('googleusercontent.com')) external.push(u);
  });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  expect(external).toEqual([]);
});
