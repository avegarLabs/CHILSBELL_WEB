import { test, expect } from '@playwright/test';

test.describe('escritorio', () => {
  test.skip(({ isMobile }) => isMobile, 'solo escritorio');

  test('el teléfono de urgencias del header permanece visible al desplazar', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));

    const call = page.locator('.header').getByRole('link', { name: '5466 8207' });
    await expect(call).toBeInViewport();
    await expect(call).toHaveAttribute('href', 'tel:+5354668207');
  });
});

test.describe('móvil', () => {
  test.skip(({ isMobile }) => !isMobile, 'solo móvil');

  test('privacidad mantiene el acceso directo a urgencias', async ({ page }) => {
    await page.goto('/privacidad');

    const call = page.locator('.urgency').getByRole('link', { name: /Llamar ahora/ });
    await expect(call).toBeVisible();
    await expect(call).toHaveAttribute('href', 'tel:+5354668207');
  });
});

test('la fecha mínima se actualiza con la fecha del visitante', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-05T12:00:00Z'));
  await page.goto('/#cita');

  await expect(page.getByLabel('Día que prefieres (opcional)')).toHaveAttribute('min', '2026-12-05');
});
