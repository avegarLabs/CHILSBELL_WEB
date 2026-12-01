import { test, expect } from '@playwright/test';

test.describe('móvil', () => {
  test.skip(({ isMobile }) => !isMobile, 'solo móvil');

  test('el menú se abre, se cierra con Escape y devuelve el foco', async ({ page }) => {
    await page.goto('/');
    const toggle = page.getByRole('button', { name: 'Menú' });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Servicios y precios' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toBeFocused();
  });

  test('la barra de urgencia está visible sin hacer scroll y llama con prefijo +53', async ({ page }) => {
    await page.goto('/');
    const call = page.locator('.urgency').getByRole('link', { name: /Llamar ahora/ });
    await expect(call).toBeInViewport();
    await expect(call).toHaveAttribute('href', 'tel:+5354668207');
  });
});

test.describe('escritorio', () => {
  test.skip(({ isMobile }) => isMobile, 'solo escritorio');

  test('la navegación está visible y el botón de menú no', async ({ page }) => {
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Principal' });
    await expect(page.getByRole('button', { name: 'Menú' })).toBeHidden();
    await expect(nav.getByRole('link', { name: 'Nosotros' })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Agendar cita' })).toHaveAttribute('href', '/#cita');
  });
});
