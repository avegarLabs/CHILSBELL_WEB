import { test, expect } from '@playwright/test';

test('envía a WhatsApp con el mensaje redactado', async ({ page }) => {
  await page.route('https://wa.me/**', (route) => route.fulfill({ status: 200, body: 'ok' }));
  await page.goto('/#cita');

  await page.getByLabel('Tu nombre').fill('Camila');
  await page.getByLabel('Tratamiento').selectOption({ label: 'Ortodoncia' });
  await page.getByLabel('Día que prefieres (opcional)').fill('2026-12-03');
  await page.getByLabel('Algo que debamos saber (opcional)').fill('Tengo brackets antiguos');

  const nav = page.waitForURL(/wa\.me/);
  await page.getByRole('button', { name: 'Pedir cita por WhatsApp' }).click();
  await nav;

  const text = new URL(page.url()).searchParams.get('text');
  expect(text).toBe(
    'Hola, soy Camila. Quisiera pedir cita para: Ortodoncia.\n' +
      'Me vendría bien el jueves 3 de diciembre.\n' +
      'Nota: Tengo brackets antiguos',
  );
});

test('sin nombre muestra el error y no navega', async ({ page }) => {
  await page.goto('/#cita');
  await page.getByRole('button', { name: 'Pedir cita por WhatsApp' }).click();
  await expect(page).toHaveURL(/#cita$/);
  const missing = await page.getByLabel('Tu nombre').evaluate((el: HTMLInputElement) => el.validity.valueMissing);
  expect(missing).toBe(true);
});
